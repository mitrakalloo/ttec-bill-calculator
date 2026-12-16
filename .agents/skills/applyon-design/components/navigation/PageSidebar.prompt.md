Primary app-shell navigation, responsive across desktop/tablet/mobile. Desktop shows full labels; tablet (≤1024px) collapses to icon-only rail (sub-items hidden); mobile (≤680px) hides behind a hamburger button that opens an overlay drawer. Primary items support a `children` array for collapsible sub-items (e.g. Compliance → Lending/Onboarding/KYC, Service → Calls/Loan Changes/Account Changes/Data Requests/Support Queries) that expand inline on click. An "Administration" (or custom-labeled) secondary group sits below a divider, and a token-usage indicator card is pinned to the bottom.

```jsx
<PageSidebar activeItem="requests" onNavigate={setScreen} quotaUsed={312} quotaTotal={500} quotaResetDays={11} />
```

Pass `primaryItems`/`secondaryItems`/`secondaryLabel` to override the defaults (Search Tasks, Contacts, Requests, Compliance, Service, Loans grouped under "Modules" / Administration: Team, Audit Ledger, Settings). Token usage is managed via the "Manage" CTA in the Token Usage widget, which navigates to `token-usage`.
