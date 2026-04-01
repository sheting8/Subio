export const SUBSCRIPTION_COLORS = [
  { bg: '#EEEDFE', text: '#3C3489' },
  { bg: '#E1F5EE', text: '#085041' },
  { bg: '#FAECE7', text: '#993C1D' },
  { bg: '#E6F1FB', text: '#0C447C' },
  { bg: '#FAEEDA', text: '#633806' },
  { bg: '#EAF3DE', text: '#27500A' },
  { bg: '#FBEAF0', text: '#72243E' },
  { bg: '#FCEBEB', text: '#791F1F' },
] as const

export function getColorByIndex(index: number) {
  return SUBSCRIPTION_COLORS[index % SUBSCRIPTION_COLORS.length]
}
