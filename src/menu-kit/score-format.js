const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumSignificantDigits: 3 });

export function compactScore(n) {
  if (Math.abs(n) < 1e12) return compact.format(n).replace('K', 'k');
  return `${Number((n / 1e9).toPrecision(3))}B`;
}

// Use the already bound canvas font. Host labels may include grouping spaces,
// units or nonnumeric status copy; leave everything except the score intact.
export function fitScore(g, text, max) {
  if (g.measureText(text).width <= max) return text;
  return text.replace(/\d{1,3}(?:[,\s]\d{3})+|\d{4,}/, digits => compactScore(Number(digits.replace(/[,\s]/g, ''))));
}
