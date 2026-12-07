const UNITS = ["B", "KB", "MB", "GB", "TB"];
const numberFormat = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 1,
});

// "18,4 GB", "3 MB", "0 B". Steps of 1024, the same way Windows shows disk space.
export const formatBytes = (bytes) => {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${numberFormat.format(value)} ${UNITS[unit]}`;
};
