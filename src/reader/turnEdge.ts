/** The middle of the sheet remains available for reading and tools.
 * Apply the same edge measure before and after entering the chapter. */
export function turnEdge(x: number, sheet: DOMRect): -1 | 0 | 1 {
  const inset = Math.min(100, sheet.width * .23);
  if (x < sheet.left + inset) return -1;
  if (x > sheet.right - inset) return 1;
  return 0;
}
