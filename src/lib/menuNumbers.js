// The number the bot shows for each row: the bot numbers only the active rows, in list order
// (botService.js: findAllActive, findActiveFaqsByServiceId). Inactive rows get no number.
// rows must already be in menu order. Returns a Map from id to number.
export function activeNumbers(rows) {
  const numbers = new Map();
  rows
    .filter((row) => row.is_active)
    .forEach((row, index) => numbers.set(row.id, index + 1));
  return numbers;
}
