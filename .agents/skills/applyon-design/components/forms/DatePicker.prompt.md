Single date picker with a calendar popover. Set `range` to pick a start/end pair instead — `value`/`defaultValue`/`onChange` switch to `{start, end}` objects and the calendar highlights the span between clicks.

Set `dateFormat` to control how the selected date is displayed, using tokens `YYYY`/`YY`, `MMMM`/`MMM`/`MM`/`M`, `DD`/`D` (default `"MMM D, YYYY"`).

Set `minDate`/`maxDate` to bound selectable dates — out-of-range days render dimmed and disabled.

In range mode, set `rangePresets` to `true` for the default preset list (7 days, month to date, 1 month, 3 months) as a sidebar in the popover, or pass an array of `{ label, getValue: () => ({ start, end }) }` for custom presets.

```jsx
<DatePicker label="Date of Birth" placeholder="Select date" />
<DatePicker label="Reporting Period" range onChange={setPeriod} rangePresets />
<DatePicker label="Due Date" dateFormat="DD/MM/YYYY" />
<DatePicker label="Appointment" minDate={new Date()} maxDate={addDays(new Date(), 60)} />
```
