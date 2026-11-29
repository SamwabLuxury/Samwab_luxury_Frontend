/** How an asking price sits among recent sales. */
export function comparePrice(asking: number, sales: readonly number[]) {
  const sorted = [...sales].sort((a, b) => a - b)
  const below = sorted.filter((sale) => sale < asking).length
  const middle = sorted.length
    ? Math.round(
        ((sorted[Math.floor((sorted.length - 1) / 2)] ?? 0) +
          (sorted[Math.ceil((sorted.length - 1) / 2)] ?? 0)) /
          2,
      )
    : 0
  return {
    below,
    total: sorted.length,
    low: sorted[0] ?? 0,
    high: sorted.at(-1) ?? 0,
    middle,
    position:
      asking > middle ? ('above' as const) : asking < middle ? ('below' as const) : ('at' as const),
  }
}
