// Mått i tiondels millimeter och priser i ören.
export function mm(n: number) {
  return String(n / 10).replace(".", ",");
}
export function kr(n: number) {
  return (n / 100).toFixed(2).replace(".", ",") + " kr";
}
