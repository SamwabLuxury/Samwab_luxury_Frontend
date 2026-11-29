const formatters = new Map<string, Intl.NumberFormat>()

function getFormatter(key: string, create: () => Intl.NumberFormat): Intl.NumberFormat {
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = create()
    formatters.set(key, formatter)
  }
  return formatter
}

/** Formats a whole-unit amount without the currency code, e.g. 14200 → "$14,200". */
export function formatPrice(amount: number, currency = 'USD', locale = 'en-US'): string {
  return getFormatter(
    `${locale}:${currency}`,
    () => new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }),
  ).format(amount)
}

/** Exact amount with cents for documents, e.g. 14200 → "$14,200.00". */
export function formatPriceExact(amount: number, currency = 'USD', locale = 'en-US'): string {
  return getFormatter(
    `${locale}:${currency}:exact`,
    () => new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 2 }),
  ).format(amount)
}

/** Short form for ranges and hints, e.g. 13100 → "$13.1k". */
export function formatCompactPrice(amount: number, currency = 'USD', locale = 'en-US'): string {
  return getFormatter(
    `${locale}:${currency}:compact`,
    () =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        notation: 'compact',
        maximumFractionDigits: 1,
      }),
  )
    .format(amount)
    .replace('K', 'k')
}
