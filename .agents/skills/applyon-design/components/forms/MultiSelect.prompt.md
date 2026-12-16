Searchable multi-select with chip field. Use over `Select multiple` when users type to filter or need to add values not in the list. `creatable` adds an "Add “query”" row when there's no exact match — the new item is selected and reported via `onCreate`. `searchPlacement="inline"` (default) types in the chip field; `"popover"` puts search in the panel. Keyboard: ↑/↓, Enter to pick/add, Backspace removes last chip, Esc closes.

```jsx
<MultiSelect label="Loan Programs" creatable options={[{value:'conv',label:'Conventional'},{value:'fha',label:'FHA'}]} defaultValue={['conv']} onChange={setPrograms} onCreate={saveProgram} />
```
