// iso2, country name, dial code, [min,max] national significant number digit length
export const COUNTRIES = [
  { iso2: 'us', name: 'United States', dial: '1', digits: [10, 10] },
  { iso2: 'ca', name: 'Canada', dial: '1', digits: [10, 10] },
  { iso2: 'gb', name: 'United Kingdom', dial: '44', digits: [9, 10] },
  { iso2: 'ie', name: 'Ireland', dial: '353', digits: [7, 9] },
  { iso2: 'fr', name: 'France', dial: '33', digits: [9, 9] },
  { iso2: 'de', name: 'Germany', dial: '49', digits: [6, 11] },
  { iso2: 'es', name: 'Spain', dial: '34', digits: [9, 9] },
  { iso2: 'it', name: 'Italy', dial: '39', digits: [8, 10] },
  { iso2: 'pt', name: 'Portugal', dial: '351', digits: [9, 9] },
  { iso2: 'nl', name: 'Netherlands', dial: '31', digits: [9, 9] },
  { iso2: 'be', name: 'Belgium', dial: '32', digits: [8, 9] },
  { iso2: 'ch', name: 'Switzerland', dial: '41', digits: [9, 9] },
  { iso2: 'at', name: 'Austria', dial: '43', digits: [4, 13] },
  { iso2: 'se', name: 'Sweden', dial: '46', digits: [7, 9] },
  { iso2: 'no', name: 'Norway', dial: '47', digits: [8, 8] },
  { iso2: 'dk', name: 'Denmark', dial: '45', digits: [8, 8] },
  { iso2: 'fi', name: 'Finland', dial: '358', digits: [6, 10] },
  { iso2: 'pl', name: 'Poland', dial: '48', digits: [9, 9] },
  { iso2: 'gr', name: 'Greece', dial: '30', digits: [10, 10] },
  { iso2: 'mx', name: 'Mexico', dial: '52', digits: [10, 10] },
  { iso2: 'br', name: 'Brazil', dial: '55', digits: [10, 11] },
  { iso2: 'ar', name: 'Argentina', dial: '54', digits: [10, 11] },
  { iso2: 'cl', name: 'Chile', dial: '56', digits: [9, 9] },
  { iso2: 'co', name: 'Colombia', dial: '57', digits: [10, 10] },
  { iso2: 'in', name: 'India', dial: '91', digits: [10, 10] },
  { iso2: 'cn', name: 'China', dial: '86', digits: [7, 11] },
  { iso2: 'jp', name: 'Japan', dial: '81', digits: [9, 10] },
  { iso2: 'kr', name: 'South Korea', dial: '82', digits: [8, 10] },
  { iso2: 'sg', name: 'Singapore', dial: '65', digits: [8, 8] },
  { iso2: 'hk', name: 'Hong Kong', dial: '852', digits: [8, 8] },
  { iso2: 'ph', name: 'Philippines', dial: '63', digits: [10, 10] },
  { iso2: 'id', name: 'Indonesia', dial: '62', digits: [9, 12] },
  { iso2: 'vn', name: 'Vietnam', dial: '84', digits: [9, 10] },
  { iso2: 'th', name: 'Thailand', dial: '66', digits: [8, 9] },
  { iso2: 'ae', name: 'United Arab Emirates', dial: '971', digits: [8, 9] },
  { iso2: 'sa', name: 'Saudi Arabia', dial: '966', digits: [8, 9] },
  { iso2: 'il', name: 'Israel', dial: '972', digits: [8, 9] },
  { iso2: 'za', name: 'South Africa', dial: '27', digits: [9, 9] },
  { iso2: 'ng', name: 'Nigeria', dial: '234', digits: [7, 10] },
  { iso2: 'eg', name: 'Egypt', dial: '20', digits: [9, 10] },
  { iso2: 'au', name: 'Australia', dial: '61', digits: [9, 9] },
  { iso2: 'nz', name: 'New Zealand', dial: '64', digits: [8, 10] },
];
export const DEFAULT_DIGITS = [7, 15];
export function findCountry(iso2) {
  return COUNTRIES.find(c => c.iso2 === iso2);
}
export function flagUrl(iso2) {
  return `https://flagcdn.com/24x18/${iso2}.png`;
}
