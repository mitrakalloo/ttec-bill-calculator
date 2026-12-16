Phone number field with a flag country selector, pre-populated dial code, and live length validation as the user types.

```jsx
<PhoneInput label="Mobile number" defaultCountry="us" required />
```

Pass `allowedCountries` (array of lowercase iso2 codes, e.g. `['us','ca','mx']`) to restrict the country list — useful when a product only serves specific markets. `defaultCountry` pre-selects the dial code shown before the user picks. Validation runs against each country's expected national number length and shows an inline message once the field is touched; pass `error` to override with a server-side message instead. `onChange` receives `{ iso2, dial, number, e164, valid }` on every keystroke and country change.
