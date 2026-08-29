const COUNTRY_TO_FLAG: Record<string, string> = {
  "Afghanistan": "\u{1F1E6}\u{1F1EB}",
  "Australia": "\u{1F1E6}\u{1F1FA}",
  "Bangladesh": "\u{1F1E7}\u{1F1E9}",
  "Barbados": "\u{1F1E7}\u{1F1E7}",
  "Canada": "\u{1F1E8}\u{1F1E6}",
  "England": "\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}",
  "India": "\u{1F1EE}\u{1F1F3}",
  "Ireland": "\u{1F1EE}\u{1F1EA}",
  "Jamaica": "\u{1F1EF}\u{1F1F2}",
  "Kenya": "\u{1F1F0}\u{1F1EA}",
  "Namibia": "\u{1F1F3}\u{1F1E6}",
  "Nepal": "\u{1F1F3}\u{1F1F5}",
  "Netherlands": "\u{1F1F3}\u{1F1F1}",
  "New Zealand": "\u{1F1F3}\u{1F1FF}",
  "Oman": "\u{1F1F4}\u{1F1F2}",
  "Pakistan": "\u{1F1F5}\u{1F1F0}",
  "Papua New Guinea": "\u{1F1F5}\u{1F1EC}",
  "Scotland": "\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}",
  "South Africa": "\u{1F1FF}\u{1F1E6}",
  "Sri Lanka": "\u{1F1F1}\u{1F1F0}",
  "Trinidad and Tobago": "\u{1F1F9}\u{1F1F9}",
  "UAE": "\u{1F1E6}\u{1F1EA}",
  "United Arab Emirates": "\u{1F1E6}\u{1F1EA}",
  "United Kingdom": "\u{1F1EC}\u{1F1E7}",
  "United States": "\u{1F1FA}\u{1F1F8}",
  "USA": "\u{1F1FA}\u{1F1F8}",
  "West Indies": "\u{1F3CF}",
  "Zimbabwe": "\u{1F1FF}\u{1F1FC}",
}

export function getCountryFlag(country: string | null | undefined): string {
  if (!country) return ""
  return COUNTRY_TO_FLAG[country] ?? ""
}

const COUNTRY_DISPLAY: Record<string, string> = {
  "UAE": "United Arab Emirates",
  "USA": "United States",
}

export function getCountryDisplayName(country: string): string {
  return COUNTRY_DISPLAY[country] ?? country
}
