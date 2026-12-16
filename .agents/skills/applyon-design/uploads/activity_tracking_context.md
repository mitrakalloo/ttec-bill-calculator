# Sales Activity Tracking — Current State Context

> Reference document describing the **actual** implementation of the sales activity
> tracking feature as it exists in the codebase. Every statement below was verified
> against source. File paths are given so any claim can be checked directly.

---

## 1. Feature Overview

The sales activity tracking feature lets sales agents log discrete sales activities
(calls, contacts, appointments, interviews, applications, sales, referrals), tracks
those activities against **weekly/period targets**, and surfaces progress on a
dashboard plus five matrix reports. It spans two Django apps:

- **`leads`** — owns the data models (`Activity`, `Target`, `SalesProduct`,
  `Schedule`), the business-logic services (`leads/services/targets.py`,
  `leads/services/schedules.py`), the read-side selectors (`leads/selectors.py`),
  and the Django admin registrations (`leads/admin.py`). The `Lead` model (also in
  `leads`) gains an `is_sales` flag.
- **`frontend`** — owns the user-facing forms (`frontend/forms/activities.py`,
  `frontend/forms/targets.py`), views (`frontend/views/dashboard.py`,
  `frontend/views/activities.py`, `frontend/views/targets.py`,
  `frontend/views/reports.py`), the report/target filters (`frontend/filters.py`),
  templates, and the dependent-dropdown JS (`frontend/static/js/sales-tracking.js`).

The `Source` and `Workflow` metadata models (app `metadata`) participate via a
`SourceType.SALES` source type and the `code='sal'` sales workflow.

---

## 2. Models

### 2.1 `Schedule` — `leads/models/schedule.py`

Represents one **week-slice** of a calendar month: a contiguous run of days that
share both a calendar month and an ISO-week Monday. Weeks straddling a month
boundary split into two slices.

| Field | Type | Notes |
|---|---|---|
| `reporting_month` | `CharField(max_length=7)` | Format `YYYY-MM` |
| `slice_start_date` | `DateField` | First day of the slice |
| `slice_end_date` | `DateField` | Last day of the slice |
| `days_in_week` | `SmallIntegerField` | Calendar days in this slice (1–7) |
| `weight` | `DecimalField(max_digits=5, decimal_places=4)` | `days_in_week / 7` |
| `parent_week_start` | `DateField` | The Monday of the ISO week containing the slice |

- **Property `status`**: `'Full'` if `days_in_week == 7`, else `'Partial'`.
- `Meta.ordering = ['slice_start_date']`.
- `__str__` → `'{slice_start_date} – {slice_end_date} ({status})'`.
- Extends `core.models.BaseModel`.

### 2.2 `Target` — `leads/models/target.py`

A target period for one or more agents, or a global fallback.

**Custom manager** `TargetQuerySet` (`objects = TargetQuerySet.as_manager()`):
- `active_for_user(user)` — user-specific (non-global, unlocked, covering today)
  takes priority, else the active global target, else `None`.
- `for_period(start, end)` — overlapping targets.
- `global_targets()` / `agent_targets()` — filter on `is_global`.

**Fields:**

| Field | Type | Notes |
|---|---|---|
| `users` | `ManyToManyField(AUTH_USER_MODEL, related_name='targets', blank=True)` | Agents assigned. Blank for global targets. |
| `is_global` | `BooleanField(default=False)` | Applies to all users lacking a user-specific target |
| `start_date` | `DateField` | |
| `end_date` | `DateField` | |
| `is_locked` | `BooleanField(default=False)` | Past targets are locked / uneditable |
| `target_call_made` | `PositiveIntegerField(default=0)` | |
| `target_contact_made` | `PositiveIntegerField(default=0)` | |
| `target_appointment_scheduled` | `PositiveIntegerField(default=0)` | |
| `target_interview_kept` | `PositiveIntegerField(default=0)` | |
| `target_fact_find_completed` | `PositiveIntegerField(default=0)` | |
| `target_closing_interview_kept` | `PositiveIntegerField(default=0)` | |
| `target_application_submitted` | `PositiveIntegerField(default=0)` | |
| `target_clients_sold` | `PositiveIntegerField(default=0)` | |
| `target_referrals_new_leads` | `PositiveIntegerField(default=0)` | |
| `target_api_value` | `DecimalField(max_digits=12, decimal_places=2, default=0)` | Monetary, decimal |

**Class attributes:**
- `ACTIVITY_FIELDS` — ordered list of the ten `target_*` field names; iterated by
  service functions, the create view and the target forms/tables.

**Methods / properties:**
- `clean()` — raises `ValidationError` if `start_date > end_date`. Explicitly does
  **not** enforce global/agent rules (the `users` M2M is unavailable pre-save), so
  those live in the form/admin layer.
- `period` property → `'{start_date} – {end_date}'`.
- `total_days` property → `(end_date - start_date).days + 1`, or `0`.
- `get_absolute_url()` → `reverse('agent_target_edit', pk=self.pk)`.
- `__str__` → a **derived label**: `'Global — {start_date} to {end_date}'` for a
  global target, else `'{first user's full name} — {start_date} to {end_date}'`
  (`'—'` when no user). `title` is no longer stored on the model.
- `Meta.ordering = ['-start_date']`.

### 2.3 `SalesProduct` — `leads/models/sales_product.py`

A sellable product, used to tag Application Submitted activities (and the lead they
relate to). Replaces the previous "product = workflow" overloading.

| Field | Type | Notes |
|---|---|---|
| `name` | `CharField(max_length=150)` | |
| `is_active` | `BooleanField(default=True)` | Only active products appear in forms/report columns |

- `Meta.ordering = ['name']`, `verbose_name='sales product'`.
- `__str__` → `name`.
- Extends `core.models.BaseModel`.

> The `DailyTarget` model has been **removed** entirely (model, history,
> queryset, services, admin inline and migration). Targets are no longer broken
> into per-day rows; dashboard progress is derived directly from `Activity`
> records over `Schedule`-slice date ranges.

### 2.4 `Activity` — `leads/models/activity.py`

An activity logged by a user, optionally linked to a `Lead`. The `user` (not the
lead) is the canonical owner for all target tracking.

**`ActivityType` (TextChoices):** `call_made` "Call Made", `contact_made`
"Contact Made", `appointment_scheduled` "Appointment Scheduled", `interview_kept`
"Interview Kept", `fact_find_completed` "Fact Find Completed",
`closing_interview_kept` "Closing Interview Kept", `application_submitted`
"Application Submitted", `clients_sold` "Clients Sold", `referrals_new_leads`
"Referrals/New Leads".

**Inner choice classes:**
- `Potential`: `cold` Cold, `warm` Warm, `hot` Hot.
- `ContactType`: `face_to_face` Face to Face, `whatsapp` WhatsApp, `email` Email,
  `telephone_call` Telephone Call, `facebook` Facebook, `instagram` Instagram,
  `linkedin` LinkedIn, `other` Other.
- `MeetingType`: `in_person` In-Person, `virtual` Virtual.
- `ReferralType`: `from_call` From Call, `interview` Interview, `fact_find`
  Fact Find, `closing_interview` Closing Interview, `other_source` Other Source.
- **Note:** the task brief lists a `ProductChoice` inner class — **no such class
  exists**. Product is captured via the `product` FK to `leads.SalesProduct`.

**Fields:**

| Field | Type | Notes |
|---|---|---|
| `activity_type` | `CharField(max_length=30, choices=ActivityType, null=True, blank=True, db_index=True)` | |
| `lead` | `ForeignKey('leads.Lead', on_delete=SET_NULL, related_name='activities', null=True, blank=True)` | |
| `user` | `ForeignKey(AUTH_USER_MODEL, on_delete=PROTECT, related_name='activities', null=False)` | Owner |
| `value` | `DecimalField(max_digits=12, decimal_places=2, default=0, null=True, blank=True)` | API value (Application Submitted) |
| `potential` | `CharField(choices=Potential, null/blank)` | |
| `contact_type` | `CharField(choices=ContactType, null/blank)` | |
| `meeting_type` | `CharField(choices=MeetingType, null/blank)` | |
| `appointment_datetime` | `DateTimeField(null/blank)` | |
| `appointment_location` | `CharField(max_length=120, null/blank)` | |
| `product` | `ForeignKey('leads.SalesProduct', on_delete=SET_NULL, related_name='activities', null/blank)` | Product selected on Application Submitted |
| `referral_type` | `CharField(choices=ReferralType, null/blank)` | |
| `notes` | `TextField(blank=True)` | |

- `get_detail_fields()` returns `(label, value)` pairs for every populated field
  not already shown in the activity summary (value, potential, contact type,
  meeting type, appointment datetime, appointment location, product, referral type).
  Used when building history change reasons.
- `__str__` → `'Activity {pk} ({activity_type})'`.

### 2.5 `Lead` (relevant fields) — `leads/models/lead.py`

| Field | Type | Notes |
|---|---|---|
| `is_sales` | `BooleanField(default=False, db_index=True)` | Set **once on creation** for sales-activity leads; help text states it does **not** change when workflow updates |
| `workflow` | `ForeignKey('metadata.workflow', on_delete=PROTECT, related_name='leads')` | Sales leads start on the `sal` workflow (no longer reassigned by Application Submitted) |
| `sales_product` | `ForeignKey('leads.SalesProduct', on_delete=SET_NULL, related_name='leads', null/blank)` | Set by Application Submitted; gates the Clients Sold dropdown. Distinct from `product` (FK to `products.product`, the quote/insurance product) |
| `source` | `ForeignKey('metadata.source', on_delete=SET_NULL, related_name='leads', null=True, editable=False)` | Stores the selected Sales source for Call Made leads |
| `assignee` | `ForeignKey(AUTH_USER_MODEL, on_delete=SET_NULL, null/blank, related_name='leads')` | The owning agent |
| `value` | `DecimalField(max_digits=64, decimal_places=2, default=0)` | Lead's monetary value (distinct from `Activity.value`) |

Other fields referenced by activity creation: `assigner`, `team`, `location`,
`country`, `status` (the last two normalized by `Lead.clean()`/`save()`).
`Lead.objects` is a `LeadQuerySet`.

### 2.6 `Workflow` (relevant fields) — `metadata/models/workflow.py` + `core/models/choice.py`

`Workflow` extends `ChoiceModel`, which provides:
- `name` `CharField(max_length=100)`, `key` `CharField` (slugified), `code`
  `CharField(max_length=40, blank=True)`, plus `is_enabled`, `is_public`,
  `is_default`.

The activity feature keys off **`code`**: the sales workflow has `code='sal'`
(constant `SALES_WORKFLOW_CODE = 'sal'` in `leads/services/targets.py`). The
Product dropdown and Product-by-Source report exclude `code__in=['rl', 'sal']`.
There is no boolean `is_sales` field on `Workflow` — "sales" is expressed purely
via `code='sal'`.

### 2.7 `Source` — `metadata/models/source.py`

`Source` extends `ChoiceModel` (so it has `name`, `key`, `code`, etc.) and adds:

| Field | Type | Notes |
|---|---|---|
| `type` | `CharField(max_length=10, choices=SourceType, default=SourceType.LEAD)` | |

`SourceType` (TextChoices): `lead` "Lead", `sales` "Sales". The Call Made form and
the API-by-Source report restrict to `type=SourceType.SALES`; standard lead filters
restrict to `type=SourceType.LEAD`.

---

## 3. Activity Types and Choices

The form↔type mapping lives in `ACTIVITY_FORM_MAP` (`frontend/forms/activities.py`).
All forms subclass the project `Form`/`ModelForm` base. The blank choice
`('', '---------')` is prepended to every `ChoiceField` via the `_choices()` helper.
Three service paths exist (`leads/services/targets.py`):
**A = Call Made (creates Lead)**, **B = links to existing Lead**, **C = Referrals
(no Lead)**.

| Activity Type | Form | Required fields | Optional fields | Path | Lead behaviour |
|---|---|---|---|---|---|
| Call Made | `CallMadeForm` | `first_name`, `last_name`, `phone_number`, `email`, `source` (Sales sources only) | `potential`, `notes` | **A** | **Creates** a new Lead |
| Contact Made | `ContactMadeForm` | `lead`, `contact_type` | `notes` | **B** | Links to existing Lead |
| Appointment Scheduled | `AppointmentScheduledForm` | `lead`, `meeting_type`, `appointment_datetime`, `appointment_location` | `notes` | **B** | Links to existing Lead |
| Interview Kept | `InterviewKeptForm` | `lead`, `meeting_type` | `notes` | **B** | Links to existing Lead |
| Fact Find Completed | `FactFindCompletedForm` | `lead`, `meeting_type` | `notes` | **B** | Links to existing Lead |
| Closing Interview Kept | `ClosingInterviewKeptForm` | `lead`, `meeting_type`, `appointment_datetime`, `appointment_location` | `notes` | **B** | Links to existing Lead |
| Application Submitted | `ApplicationSubmittedForm` | `lead`, `product` (active `SalesProduct`s), `value` | `notes` | **B** | Links to existing Lead **and sets its `sales_product`** to the chosen product |
| Clients Sold | `ClientsSoldForm` | `lead` | `notes` | **B** | Links to existing Lead (dropdown scoped to leads with `sales_product` set, see §7) |
| Referrals/New Leads | `ReferralsNewLeadsForm` | `referral_type` | `notes` | **C** | **No** Lead |

Notes:
- `appointment_datetime` uses `SplitDateTimeField` with a custom `DateTimeWidget`.
- `phone_number` uses a custom `PhoneField`; `lead` uses `LeadChoiceField`
  (searchable select).
- "Required" vs "optional" is taken from each field's `required=` (notes are always
  `required=False`; choice fields default to required unless marked otherwise).
- The modal template `activity_log_form.html` shows the copy *"all fields are
  optional"*, but the **form field definitions are authoritative** — many fields are
  required server-side regardless of that copy.

---

## 4. Target System

### 4.1 Creating a Target

Two entry points: the supervisor frontend (`TargetForm` /
`AgentTargetCreateView`, agent targets only) and the Django admin (`TargetAdmin`,
including global). Fields submitted: `users` (M2M), `start_date`,
`end_date`, the ten `target_*` activity values. Validation:
- `Target.clean()` rejects `start_date > end_date`.
- `TargetForm.clean()` rejects `end_date <= start_date`.
- `target_validate_no_overlap(...)` enforces no overlapping target per scope
  (see §4.10).

> **DailyTarget generation removed.** Targets no longer spawn per-day rows.
> The previous `daily_targets_generate` / `daily_targets_sync` services and their
> floor+remainder distribution helpers have been deleted; the admin and create
> view no longer call them. Dashboard progress is derived directly from
> `Activity` records over `Schedule`-slice date ranges (see §6).

### 4.7 `target_active_for_user(*, user)` — `leads/selectors.py`

Resolves the active target for a user: (1) user-specific
(`users=user, is_global=False`, covering today, `is_locked=False`); else
(2) the active global target (`is_global=True`, covering today, unlocked); else
`None`. This mirrors `TargetQuerySet.active_for_user` exactly.

### 4.8 `is_global` flag

A global target (`is_global=True`, no users) is the fallback for any user without a
user-specific target. Only one active global target may exist per period (enforced
by `target_validate_no_overlap`). Global targets are **admin-only** — `TargetForm`
never sets `is_global`.

### 4.9 `is_locked` flag

When `True`, the target is treated as a locked past target:
- `TargetQuerySet.active_for_user` / `target_active_for_user` exclude locked targets.
- `TargetAdmin` makes **all** fields read-only for a locked target and rejects edits
  in `save_model` with an error message.

There is no code in this feature that automatically *sets* `is_locked=True`; it is a
manually/externally toggled flag respected by the read and admin layers.

### 4.10 M2M `users` + per-user overlap validation

`target_validate_no_overlap(*, users, is_global, start_date, end_date,
exclude_pk=None)`:
- Builds a base queryset of targets overlapping `[start_date, end_date]`
  (`start_date__lte=end_date, end_date__gte=start_date`), optionally excluding self.
- If `is_global`: error if any overlapping global target exists.
- Else: iterates each user; if that user already has an overlapping non-global
  target, the user's full name is collected and a single error naming all
  conflicting agents is raised.

Because the M2M is unavailable until after save, both the admin (`save_model`) and
the create view (`form_valid`) read `users` from `form.cleaned_data` and call this
validator before saving.

---

## 5. Schedule System

### 5.1 Structure
See §2.1. Each `Schedule` is one month-week slice with a `weight = days_in_week/7`
and a `parent_week_start` Monday.

### 5.2 `status` property
`'Full'` when `days_in_week == 7`, else `'Partial'`. Drives the dashboard's
partial-week target adjustment.

### 5.3 `weight`
`(Decimal(days_in_week) / Decimal(7)).quantize(Decimal('0.0001'))` — computed in
`generate_schedules_for_year`. A full 7-day slice → `1.0000`; a 3-day slice →
`0.4286`.

### 5.4 `generate_schedules_for_year(year)` — `leads/services/schedules.py`

1. Iterate every date from Jan 1 to Dec 31 of `year`.
2. Group dates into an `OrderedDict` keyed by `(calendar_month 'YYYY-MM',
   parent_week_start Monday)`.
3. For each group build a `Schedule` with `days_in_week = len(dates)`,
   `slice_start_date = min(dates)`, `slice_end_date = max(dates)`,
   `weight`, and `parent_week_start`.
4. **Delete** all existing schedules for the year
   (`reporting_month__startswith='{year}-'`), then `bulk_create` the new set.

### 5.5 Admin "Generate Schedules for Year" button

`ScheduleAdmin` adds a `generate/` admin URL (`generate_view`) that calls
`generate_schedules_for_year(today.year)`, shows a success message with the count,
and redirects to the changelist. The button is rendered via the custom
`admin/leads/schedule/change_list.html` template (an extra object-tool link that
points to `generate_url`, injected in `changelist_view`'s extra context).

### 5.6 Idempotency
Re-running for the same year is safe: step 4 deletes that year's schedules first, so
two runs produce an identical set.

---

## 6. Dashboard

Built by `build_activity_cards(request)` in `frontend/views/activities.py`, consumed
by `DashboardView` (`frontend/views/dashboard.py`). The activity-tracking UI is only
rendered when `request.user.role.is_tracking_activity` is truthy
(`context['is_tracking_activity']`); otherwise the dashboard shows the standard
`weekly_totals` widgets.

`build_activity_cards` returns
`(cards, target, current_schedule, adjusted_targets, has_target, month_schedules)`,
mapped to context keys `activity_cards`, `activity_target`, `current_schedule`,
`adjusted_targets`, `has_target`, `month_schedules`.

### 6.1 Current `Schedule`
`current_schedule = Schedule.objects.filter(slice_start_date__lte=today,
slice_end_date__gte=today).first()`.

### 6.2 Active `Target`
`target = target_active_for_user(user=user)` (user-specific, else global, else
`None`). `has_target = target is not None`.

### 6.3 Week-to-Date counts
The WTD window is the current schedule slice, or — when no schedule exists — the
current ISO week (Monday→Sunday). Counts come from
`activity_counts_for_period`; the API value from `activity_api_value_for_period`.
Counts are always shown regardless of target/schedule.

### 6.4 Partial-week adjusted target — `math.ceil(value * weight)`

```python
can_adjust = has_target and current_schedule is not None
is_full = bool(current_schedule and current_schedule.status == 'Full')

def adjusted_count(value):
    if not can_adjust:    return None
    if is_full:           return int(value)
    return math.ceil(value * current_schedule.weight)
```
For integer activity targets, partial weeks scale the weekly target by the slice
weight and round **up** (`math.ceil`). The API value uses `adjusted_api`:
`Decimal(value) * weight` for partial weeks (no ceil), the raw value when full.
When `can_adjust` is `False` (no target or no schedule) the adjusted target is
`None`, which the template renders as `—`.

### 6.5 No target
When `has_target` is `False`, each card's `target`/`remaining` are `None`
(rendered `—`) but `current` counts are still shown. `remaining = max(0, target −
current)` only when `target` is not `None`.

### 6.6 Month-to-Date table columns
`month_schedules` = all schedules fully inside the current calendar month
(`slice_start_date__gte=month_start, slice_end_date__lte=month_end`), ordered by
start. The MTD table (`activity_mtd_table.html`) renders one **"Week N"** column per
schedule (loop counter) plus a **Total** column; one row per card.

### 6.7 Per-schedule counts
`activity_counts_by_schedule(user, schedules)` returns
`{activity_type: {schedule_pk: count}}`; `activity_api_value_by_schedule` returns
`{schedule_pk: api_value}`. Each card carries `schedule_counts` (list aligned to
`month_schedules`) and `schedule_total` (their sum).

> Note: `activity_counts_by_week_for_target` (fixed 1-7/8-14/15-21/22-28/29-end
> blocks) also exists in `leads/selectors.py` but is **not** used by
> `build_activity_cards`; the MTD table is driven by `Schedule` slices, not these
> fixed blocks.

---

## 7. Activity Logging Flow

### 7.1 URL and view
`POST activities/<str:activity_type>/log/` → `ActivityLogView`
(`name='activity_log'`). Permission `LEAD_ADD_LEAD`. The view uses `MessageMixin`
to surface a success/error toast and **always redirects to `index`** (the
dashboard), which re-renders the cards.

### 7.2 Dispatch
`_get_activity_type()` validates the URL kwarg against `ActivityType` (else
`Http404`). The matching form from `ACTIVITY_FORM_MAP` is bound to `request.POST`.
On invalid form, each field error is shown as an error toast and the view redirects
to `index`. On success, dispatch branches on `activity_type`:

### 7.3 The three service paths (`leads/services/targets.py`)

**Path A — Call Made → `activity_create_with_lead`:**
Splits cleaned data into `LEAD_PROSPECT_FIELDS = {first_name, last_name, email,
phone_number}` (→ Lead) vs the rest (→ Activity), pulling `source` out separately.
Requires `user.team` and a team location (else `ValidationError`). Looks up the
sales workflow by `code='sal'` (never a hardcoded pk). Creates the Lead with
`assignee=user, assigner=user, team, location, workflow=sal, is_sales=True,
source=<selected Sales source>`, runs `full_clean(exclude=['reference','country',
'status'])`, saves, then creates the `Activity` linked to that lead. Calls
`activity_record_lead_history`.

**Path B — all types except Call Made and Referrals → `activity_create_for_lead`:**
The view pops `lead` from cleaned data and passes it in. Creates an `Activity`
linked to the existing lead. If `product` is present (Application Submitted), the
lead's `sales_product` is set to that selection
(`lead.save(update_fields=['sales_product'])`). The lead's `workflow` is **not**
changed. `is_sales` is never touched. Calls `activity_record_lead_history`.

**Path C — Referrals/New Leads → `activity_create_referral`:**
Creates an `Activity` with `lead=None`. No Lead, no history record.

### 7.4 Prospect dropdown scoping
`ProspectFormMixin.queryset_lead` (used by Contact Made, Appointment Scheduled,
Interview Kept, Fact Find Completed, Closing Interview Kept, Application Submitted)
returns `lead_list_for_user(user=self.user, with_age=False).filter(is_sales=True)`
— i.e. **the user's visible sales leads** (those created by Call Made). Returns
`.none()` when no user.

### 7.5 Clients Sold dropdown difference
`ClientsSoldForm.queryset_lead` overrides the mixin:
`...filter(is_sales=True, sales_product__isnull=False)`. Clients Sold captures
sales leads that already have a `sales_product` set (i.e. an Application Submitted
activity has been logged for them).

### 7.6 Application Submitted sets the lead's product
As in Path B: when `product` (a `SalesProduct`) is supplied, the linked lead's
`sales_product` is set to that product and saved (`update_fields=['sales_product']`).
The activity's own `product` FK is also set when the `Activity` is created.

### 7.7 History records
`activity_record_lead_history(activity)`: if the activity has a lead, sets
`lead._change_reason` to `"{ActivityType display} logged by {user full name}"`
(appending `get_detail_fields()` as `", {label} {value}"` pairs when present) and
`lead._history_user = activity.user`, then `lead.save()` — producing a
`HistoricalLead` row via simple_history. Activities with no lead (Referrals) produce
no history.

---

## 8. Reports

Five matrix reports in `frontend/views/reports.py`. The **Conversion Funnel** keeps
`BaseActivityReportView`, `ActivityReportFilter` (Year → Group By → Time Period) and
`_report_matrix.html`. The **other four** subclass `PeriodActivityReportView`, use
`ActivityReportPeriodFilter` (Year → Group By → Start Period → End Period) and
`_report_period_matrix.html`, and group their tables by sub-period.

| Report | View | URL name | Measures |
|---|---|---|---|
| Conversion Funnel | `ConversionFunnelReportView` | `report_activity_conversion` (`reports/activity_conversion/`) | Lower-triangular activity-type × activity-type matrix: distinct leads sharing both activity types; diagonal = total for that type; default display **count**. Several rows carry meeting-type / product **sub-rows** (see §8.7) |
| API by Source | `APIBySourceReportView` | `report_api_by_source` (`reports/api-by-source/`) | API value/count of Application Submitted activities by agent × **Sales source**, grouped by sub-period |
| Lead Count by Source | `LeadCountBySourceReportView` | `report_lead_count_by_source` (`reports/lead-count-by-source/`) | Distinct lead counts by agent × activity type, grouped by sub-period; **count only** (uses `LeadCountReportFilter`, no Display toggle) |
| Product by Source | `ProductBySourceReportView` | `report_product_by_source` (`reports/product-by-source/`) | API value/count of Application Submitted by source × **`SalesProduct`** (active products), grouped by sub-period; has a row Total column |
| API by Contact Type | `APIByContactTypeReportView` | `report_api_by_contact_type` (`reports/api-by-contact-type/`) | API value/count by agent × contact type, attributing each Application Submitted activity to every contact type on its lead's Contact Made activities, grouped by sub-period |

### 8.1 Filter chains

**Conversion Funnel** — `ActivityReportFilter` fields: `year`, `group_by`,
`time_period`, `team`, `agent`, `display`. `GroupBy`: weekly / monthly / quarterly /
semi_annually / **annually**. `get_initial` defaults `group_by=weekly`,
`year=current year`, `display=value`, and pre-selects the Time Period covering today
via `default_time_period_value`. (Unchanged from before.)

**The other four reports** — `ActivityReportPeriodFilter` fields: `year`,
`group_by`, `start_period`, `end_period`, `team`, `agent`, `display`. **Annually is
removed** from `GroupBy` (weekly / monthly / quarterly / semi_annually). The single
Time Period control is replaced by a **Start Period + End Period** pair; the End
Period select is rendered **disabled** until a Start Period is chosen and is
constrained to options on or after the Start Period. `get_initial` defaults
`start_period` to the period covering today (`report_period_default`) and
`end_period` to the same value. `LeadCountReportFilter` subclasses this with
`has_display = False`. All filters use `filter_noop`; the views read the cleaned
values. `_year_choices` are the distinct `Schedule.reporting_month` years plus the
current year; the Agent dropdown is scoped to the selected Team.

### 8.2 Dynamic period options (JS endpoints)

**Conversion Funnel** — `TimePeriodOptionsView`
(`GET reports/time-period-options/?year=&group_by=`, `report_time_period_options`)
returns `build_time_period_options(year, group_by)`; `sales-tracking.js` repopulates
the Time Period select on Year/Group By change (disabling it for `annually`).

**The other four** — two endpoints in `leads/services/schedules.py`:
- `ReportStartPeriodOptionsView`
  (`GET reports/start-period-options/?year=&group_by=`,
  `report_start_period_options`) → `report_start_period_options(...)`.
- `ReportEndPeriodOptionsView`
  (`GET reports/end-period-options/?year=&group_by=&start_period=`,
  `report_end_period_options`) → `report_end_period_options(...)` (options ≥ start).

Option shapes per group_by: **weekly** → one per `Schedule`, value = pk, label like
`"1 Jun – 7 Jun 2026"`; **monthly** → value `YYYY-MM`, label `"January 2026"`;
**quarterly** → `Q1`–`Q4`; **semi_annually** → `H1`/`H2`. `sales-tracking.js`
repopulates Start Period on Year/Group By change, enables and populates End Period
once a Start Period is selected (and disables/clears it otherwise).

### 8.3 Sub-period derivation — `report_period_slices`
`PeriodActivityReportView.get_report` resolves `(year, group_by, start_period,
end_period)` to an **ordered list of sub-period slices** (`{'label', 'start',
'end'}`); the selectors aggregate once per slice and key the result by `label`:
- weekly → each `Schedule` slice between the start and end schedules
  (label `"1 Jun – 7 Jun 2026"`).
- monthly → each month from start to end (label `"January 2026"`).
- quarterly → each quarter from start to end (label `"Q1 2026"`).
- semi_annually → H1/H2 from start to end (label `"H1 2026"`).

The Conversion Funnel still uses `report_date_range_for_period` to resolve a single
`(start, end)` range. On a bound-but-invalid filter form, the views fall back to
default filter values so the report never silently blanks.

### 8.6 Period grouping column (the four period reports)
Each of the four period reports' selectors returns a period-grouped matrix:
`{'columns', 'period_rows', 'period_labels', 'with_row_total'}`, where
`period_rows` is one row per `(entity, period)` — the entity (agent/source) repeats
once per sub-period, carrying the period label in a **Period** column rendered as the
second column (after the entity label). `_report_period_matrix.html` renders it.

### 8.7 Conversion Funnel sub-rows
The funnel selector (`conversion_funnel_report`) attaches `sub_rows` to certain
parent rows and returns the active `products` list:
- **Appointment Scheduled, Fact Find Completed, Closing Interview Kept** → two
  sub-rows: *In-Person* and *Virtual*, counting how many of the shared leads had the
  parent activity logged with that meeting type.
- **Application Submitted** → one sub-row per active `SalesProduct` (ordered by name),
  counting how many shared leads had their Application Submitted activity linked to
  that product.
- **Interview Kept and all other rows** → no sub-rows.

Each sub-row's cells align 1:1 with the parent: empty left of the parent diagonal,
the sub-row's own count on the diagonal (no %), and `X (X%)` to the right (% of the
parent count for that column). Rendered italic/indented/muted in
`_report_matrix.html`.

### 8.4 Source scoping (Sales-only)
`api_by_source_report` builds its columns from
`Source.objects.filter(type=Source.SourceType.SALES).order_by('name')`. Activities
are filtered to `activity_type=APPLICATION_SUBMITTED, lead__isnull=False,
lead__source__isnull=False` plus team/agent scope. (Product-by-Source rows are *all*
sources that appear; only API-by-Source restricts the *columns* to Sales sources.)

### 8.5 Export
`ActivityReportExportMixin` (`frontend/views/base/mixins.py`). The shared filter bar
shows an Export button (`name="export" value="1"`) when `report_exportable`
(`has_export_permission()`, gated on `metadata.export_report`). On
`GET ...?export=1`, `BaseActivityReportView.get` builds the report from the *current
filters* and streams a synchronous `text/csv` attachment (filename
`{slugified title}-{YYYY-MM-DD}.csv`). Each column becomes a metric column + an
adjacent `%` column; monetary cells export as raw `"{:.2f}"` (no `$`/commas), counts
as integers. The export differs by report family:
- **The four period reports** (`PeriodActivityReportView.get_export_rows`) insert a
  **Period** column as the second column and emit one row per `(entity, period)`.
- **Conversion Funnel** (`ConversionFunnelReportView.get_export_rows`) inserts a
  **Breakdown** column as the second column and emits the meeting-type / product
  **sub-rows** beneath each parent row; not-applicable cells (upper triangle) export
  as empty strings, the diagonal exports metric-only.

---

## 9. Target Management (Frontend)

### 9.1 Views (`frontend/views/targets.py`)
- `AgentTargetListView` — `teams/targets/` (`agent_target_list`), perm
  `TARGET_VIEW_TARGET`. Lists `Target.objects.agent_targets()` (non-global) with
  `TargetTable` + `TargetFilterSet`. Adds `can_add_target` to context.
- `AgentTargetCreateView` — `teams/targets/add/` (`agent_target_add`), perm
  `TARGET_ADD_TARGET`, `form_class = TargetForm`. The submitted `start_date`/
  `end_date` define a **window**: `form_valid` finds every `Schedule` slice fully
  inside it and creates **one target per agent per schedule slice** (single-user
  M2M, schedule-aligned dates, the same activity values copied to each). It
  collects all agent/period overlap conflicts up front, raises a single error
  naming them before saving anything, and wraps all creations in
  `transaction.atomic()`. On success it shows a "{N} target(s) created across
  {weeks} week(s) for {agents} agent(s)." message and redirects to
  `agent_target_list` (it does **not** call `super().form_valid`). Context includes
  the active `global_target` (if any). `get_initial` pre-populates `agent`,
  `start_date` and `end_date` from query params (used by the Target Checker
  "Create Target" action).
- `AgentTargetEditView` — `teams/targets/<str:pk>/edit/` (`agent_target_edit`), perm
  `TARGET_CHANGE_TARGET`, `form_class = TargetEditForm` (the ten activity values
  only; agents and period are shown read-only). The reporting period drives
  editability: **past** targets (`end_date < today`) render every field disabled and
  reject POST with "This target cannot be edited because the reporting period has
  closed."; **current** targets are editable with a dashboard-impact warning note;
  **future** targets are fully editable with no note. The `TargetTable` agent/period
  links point here (via `Target.get_absolute_url`).
- `AgentTargetCheckerView` — `teams/targets/checker/` (`agent_target_checker`),
  perm `TARGET_VIEW_TARGET` (formerly "Target Coverage"). Lists every agent visible
  to the supervisor (`user_list_for_user`) with `AgentTargetCheckerTable` +
  `AgentTargetCheckerFilterSet`. A **Period** dropdown (schedule slices from the
  current slice up to 3 months out; default = the slice immediately after the
  current one) defines the window; each agent is annotated with `target_pk` for a
  matching non-global target. The "Target Period Set" column renders a **View
  Target** button (→ `agent_target_edit`) when a target exists, else a **Create
  Target** button (→ `agent_target_add?agent=&start_date=&end_date=`); the agent name
  links to `agent_target_list` filtered to that agent and period.

> `AgentTargetDetailView` and its `agent_target_detail` URL/template have been
> **removed**; the agent/period links now open the edit view.

### 9.2 Start/End date dropdowns and valid-date generation
`title` has been **removed** from both `TargetForm` and the `Target` model; the
form collects `users` (multi-agent), `start_date`, `end_date` and the ten activity
values. The start/end dates define a **window** for selecting schedule slices, not
the dates of a single target — one target is created per agent per schedule slice
inside the window (`agents × slices`), each with single-user M2M and
schedule-aligned dates (see §9.1). `TargetForm.clean()` keeps the
`end_date > start_date` validation and no longer has any title validation.

`start_date`/`end_date` are
`TypedChoiceField`s coerced to `date` via `_parse_date`. Choices come from
`get_valid_start_dates(year)` (1st of any month **or** any Monday; start dates
further restricted to `>= today`) and `get_valid_end_dates(year)` (last day of any
month **or** any Sunday). Labels: starts as `"1 June 2026"` / `"Mon 8 June 2026"`;
ends as `"30 June 2026"` / `"Sun 7 June 2026"`. The end-date select is rendered
**disabled** until a start date is chosen (re-enabled when bound data carries a
start date).

### 9.3 `TargetEndDateOptionsView` (JS fetch)
`GET teams/targets/end-dates/?start_date=YYYY-MM-DD` (`target_end_date_options`),
`LoginRequiredMixin`. Returns `get_valid_end_dates(year=start.year,
after=start_date)` as JSON `{value, label}` objects. `sales-tracking.js` listens on
the start-date `change` event, enables the end-date select, fetches, and repopulates
it (clearing/disabling when start is cleared).

### 9.4 Weekly-values notice & Tatil Life weekly minimums
The create template (`agent_target_create.html`) shows *"All target values entered
below are weekly values."* Each activity field label is suffixed `"(Weekly Value)"`
(via `ACTIVITY_FIELD_LABELS`). When an active global target exists,
`TargetForm.__init__` sets each field's `help_text` to
`"Tatil Life Weekly Minimum: {value}"` from that global target.
`AgentTargetCreateView` also passes `global_target` to the template context.

### 9.5 `is_global` restriction
`TargetForm.Meta.fields` does **not** include `is_global`, and the form docstring
states global targets are admin-only. The create view hardcodes `is_global=False`
in its overlap check. Global targets can therefore only be created in Django admin.

---

## 10. Django Admin (`leads/admin.py`)

Registered for this feature: `Target` (`TargetAdmin`), `Schedule`
(`ScheduleAdmin`), `Activity` (`ActivityAdmin`), and `SalesProduct`
(`SalesProductAdmin` — `list_display`/`list_filter` on `is_active`, `search_fields`
on `name`).

### 10.1 `TargetAdmin`
- `list_display`: `target_label` (the derived `__str__` label — agent name + date
  range), `target_type_display` ("Global"/"Agent"), start/end dates,
  `is_locked`, `total_days`. `list_filter`: `is_global`, `is_locked`.
  `search_fields` no longer include `title` (removed); they search the assigned
  users' name/email.
- `filter_horizontal = ['users']` (M2M widget). No inlines.
- `readonly_fields = ['is_locked']`; `get_readonly_fields` makes **all** fields
  read-only when the target `is_locked`.
- `save_model`: reads `users` from `form.cleaned_data` (M2M not yet on the object).
  On edit: refuses if the existing record is locked; runs
  `target_validate_no_overlap(..., exclude_pk=obj.pk)`; saves. On create: runs
  `target_validate_no_overlap`, saves. (No daily-target generation/sync — those
  services have been removed.) A `_target_saved` flag gates `save_related` so a
  rejected save never writes the M2M.

### 10.2 `SalesProductAdmin`
`list_display = ['name', 'is_active']`, `list_filter = ['is_active']`,
`search_fields = ['name']`.

### 10.3 `ScheduleAdmin`
- `list_display`: reporting_month, slice dates, days_in_week, `status`, weight,
  parent_week_start. `list_filter`: reporting_month.
- All model fields + `status` are read-only; `has_add_permission` returns `False`
  (schedules are generated, never hand-edited).
- `get_urls` adds `generate/` → `generate_view` (calls
  `generate_schedules_for_year(today.year)`, success message, redirect to
  changelist). `changelist_view` injects `generate_url`; the custom
  `admin/leads/schedule/change_list.html` renders the "Generate Schedules for Year"
  object-tool link.

### 10.4 `ActivityAdmin`
- `list_display`: lead, activity_type, user, value, potential, contact_type,
  meeting_type, product. `list_filter`: activity_type, potential,
  contact_type, meeting_type. `search_fields`: lead name/email, user email.
- `get_readonly_fields` makes **all** fields read-only on an existing object
  (add-only editing).

---

## 11. URL Map (`frontend/urls.py`)

| URL | Name | Method | View / purpose |
|---|---|---|---|
| `''` | `index` | GET | `DashboardView` — dashboard incl. activity cards/MTD table |
| `activities/<str:activity_type>/log/` | `activity_log` | POST | `ActivityLogView` — log an activity, redirect to dashboard |
| `teams/targets/` | `agent_target_list` | GET | `AgentTargetListView` |
| `teams/targets/checker/` | `agent_target_checker` | GET | `AgentTargetCheckerView` (precedes `<pk>` and `add` routes) |
| `teams/targets/add/` | `agent_target_add` | GET/POST | `AgentTargetCreateView` |
| `teams/targets/end-dates/` | `target_end_date_options` | GET | `TargetEndDateOptionsView` (JSON; precedes `<pk>` route) |
| `teams/targets/<str:pk>/edit/` | `agent_target_edit` | GET/POST | `AgentTargetEditView` |
| `reports/activity_conversion/` | `report_activity_conversion` | GET | `ConversionFunnelReportView` (+`?export=1`) |
| `reports/api-by-source/` | `report_api_by_source` | GET | `APIBySourceReportView` |
| `reports/lead-count-by-source/` | `report_lead_count_by_source` | GET | `LeadCountBySourceReportView` |
| `reports/product-by-source/` | `report_product_by_source` | GET | `ProductBySourceReportView` |
| `reports/api-by-contact-type/` | `report_api_by_contact_type` | GET | `APIByContactTypeReportView` |
| `reports/time-period-options/` | `report_time_period_options` | GET | `TimePeriodOptionsView` (JSON; Conversion Funnel) |
| `reports/start-period-options/` | `report_start_period_options` | GET | `ReportStartPeriodOptionsView` (JSON; four period reports) |
| `reports/end-period-options/` | `report_end_period_options` | GET | `ReportEndPeriodOptionsView` (JSON; options ≥ start period) |

Schedule generation has **no** frontend URL — it is admin-only
(`admin:leads_schedule_generate`).

---

## 12. Known Constraints and Business Rules

- **`title` is not stored on `Target`** — display labels are derived at runtime
  from the agent name and date range via `__str__` (Global targets show
  `'Global — {start} to {end}'`).
- **One `Target` per agent per schedule week** — the create form's start/end dates
  define a window; one target is created for each agent × schedule slice inside it
  (total created = `agents × slices`), each with single-user M2M and
  schedule-aligned dates. Overlap validation checks every agent/period combination
  and names all conflicts before any target is saved; creation is fully atomic.
- **Target list default filters** — start date defaults to the first day of the
  current schedule period (today, if no current slice); end date defaults to
  today + 3 months.
- **Target list "end date" filter matches on `start_date`** — it includes targets
  whose `start_date` is on or before the filter end date (not whose `end_date`
  is), so targets that start in-window but end past it still appear.
- **Sales Agent Target Checker** (`AgentTargetCheckerView`, formerly "Target Coverage") lists
  all visible agents for a selected **period** (a schedule slice from a dropdown;
  default = the slice after the current one), with a View/Create Target action per
  agent. It no longer uses a start/end date-range filter.
- **Targets cannot overlap per user** — `target_validate_no_overlap` checks each
  assigned agent and names each conflicting agent **with the overlapping period's
  dates**; one active global target per period.
- **Target editing is period-gated** — past targets (`end_date < today`) cannot be
  edited (fields disabled, POST rejected, closed-period message); current-period
  targets are editable with a dashboard-impact warning note; future targets are
  fully editable. There is no longer a target detail view.
- **`is_global` targets are admin-only** — `TargetForm` omits the field; the create
  view hardcodes `is_global=False`.
- **`is_sales=True` is set once on Lead creation and never changed** — set in
  `activity_create_with_lead`; Path B explicitly never touches it; model help text
  documents this.
- **Only Sales-type sources** appear in the Call Made form (`Source.objects.filter(
  type=SourceType.SALES)`) and as columns in the API-by-Source report.
- **Only `is_sales=True` leads** appear in non-Clients-Sold prospect dropdowns
  (`ProspectFormMixin` filters `is_sales=True`).
- **Clients Sold** shows `is_sales=True` leads with `sales_product__isnull=False`
  (i.e. sales leads that already have an Application Submitted activity logged).
- **Call Made always creates a new Lead** (Path A) on the `sal` workflow with
  `is_sales=True` and the chosen Sales source.
- **Referrals/New Leads never link to a Lead** (Path C) and produce no history.
- **Application Submitted sets the linked Lead's `sales_product`** to the selected
  active `SalesProduct` (the lead's `workflow` is no longer changed).
- **Reports: Annually removed / Start+End Period / period column** — the four
  period reports drop the Annually Group By, replace Time Period with Start Period +
  End Period (End disabled until Start chosen), and add a Period grouping column.
- **Conversion Funnel sub-rows** — Appointment Scheduled, Fact Find Completed and
  Closing Interview Kept get In-Person/Virtual sub-rows; Application Submitted gets
  one sub-row per active `SalesProduct`; Interview Kept and all other rows get none.
- **Schedule generation is idempotent** for a given year (delete-then-recreate).
- **Target start dates** must be the 1st of a month **or** a Monday (and `>= today`
  in the frontend form).
- **Target end dates** must be the last day of a month **or** a Sunday;
  `end_date > start_date` enforced by both `Target.clean()` and `TargetForm.clean()`.
- **Locked targets** are fully read-only in admin and excluded from "active target"
  resolution.
- **Partial-week dashboard targets** scale weekly target values by the current
  schedule's `weight`, rounding integer targets up (`math.ceil`); full weeks use the
  raw value; no target/schedule → `None` (rendered `—`).
- **API value** lives on `Application Submitted` activities (`Activity.value`); it is
  summed for the API card and the API-related reports.
- **Activity counts** are always derived at query time from `Activity.created_at`
  date ranges (there is no per-day target storage).
- **Activity logging requires a team + location** for Call Made (Path A) — missing
  either raises `ValidationError`.
- **Lead detail collapses to an Activities-only view** when
  `lead.workflow.code == 'sal'` or `lead.is_sales` is true (`LeadQuoteView`
  context flags `is_sales_workflow` / `is_sales_lead`; activities loaded ordered by
  `created_at`).

---

### Discrepancies vs. the briefing checklist (verified against source)

- There is **no `ProductChoice` inner class** on `Activity`; product selection uses
  the `product` FK to `leads.SalesProduct`.
- There is **no `DailyTarget` model** (it was removed); the dashboard derives
  progress from schedule-based `Activity` period counts rather than per-day rows.
- `activity_counts_by_week_for_target` exists but is **not** wired into the current
  dashboard build (which uses `Schedule`-driven MTD columns).
- There is **no `SalesReportView` URL** active — it is commented out in
  `frontend/urls.py`.
