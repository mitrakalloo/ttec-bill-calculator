Standalone label for form fields that marks required vs optional status. Use above an input/select/textarea when you need explicit required/optional signaling beyond the field's own built-in `label` prop.

Required fields get a red asterisk; optional fields get a muted "(optional)" tag. Fields that are neither show no marker. Labels use title case (e.g. "Full Name").

Use title casing for short labels (e.g. 'Email Address' or 'Date of Birth') and sentence casing for longer titles (e.g. When do you want the policy to start?)

```jsx
<FieldLabel htmlFor="ssn" required>Social Security Number</FieldLabel>
<FieldLabel htmlFor="middle-name" optional>Middle Name</FieldLabel>
<FieldLabel htmlFor="email">Email Address</FieldLabel>
```
