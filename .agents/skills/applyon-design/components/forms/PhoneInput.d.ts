export interface PhoneInputChange {
  iso2: string;
  dial: string;
  number: string;
  e164: string;
  valid: boolean;
}
export interface PhoneInputProps {
  label?: string;
  placeholder?: string;
  defaultCountry?: string;
  allowedCountries?: string[];
  value?: string;
  defaultValue?: string;
  onChange?: (result: PhoneInputChange) => void;
  error?: string;
  help?: string;
  disabled?: boolean;
  required?: boolean;
}
export function PhoneInput(props: PhoneInputProps): JSX.Element;
