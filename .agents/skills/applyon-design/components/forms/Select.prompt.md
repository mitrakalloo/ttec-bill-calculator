Strict pick-from-list — `options` takes `{value, label}` objects (or `{label, options}[]` groups). Set `multiple` to select several values at once (`value`/`onChange` become string arrays, selections render as removable chips). Search is on by default; set `searchable={false}` for a plain trigger with no filter field — the popover just lists options. Trigger height is fixed (42px min) so single- and multi-select controls line up in the same row.

```jsx
<Select label="Assigned Reviewer" options={[{value:'rd',label:'R. Delgado'},{value:'jn',label:'J. Nakamura'}]} onChange={setReviewerId} />
<Select label="Loan Types" multiple options={[{value:'conv',label:'Conventional'},{value:'fha',label:'FHA'}]} defaultValue={['conv']} onChange={setLoanTypes} />
<Select label="Institution Type" searchable={false} options={[{value:'cu',label:'Credit Union'},{value:'mb',label:'Mortgage Broker'}]} />
```
