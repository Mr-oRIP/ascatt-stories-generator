/** Misure di progetto del post. Il PNG è il doppio: 2160x2700 */
export const POST_WIDTH = 1080;
export const POST_HEIGHT = 1350;
export const POST_SCALE = 2;

/** Area verticale riservata alle righe */
export const ROWS_AREA_TOP = 366;
export const ROWS_AREA_BOTTOM = 1236;

export interface PostLayout {
  rowH: number;
  gap: number;
  startY: number;
  /** Scala dei testi rispetto a una riga alta 104 */
  scale: number;
}

/** Righe centrate nell'area: più alte con poche partite, compatte fino a 8 */
export function computePostLayout(rowCount: number): PostLayout {
  const count = Math.max(1, rowCount);
  const available = ROWS_AREA_BOTTOM - ROWS_AREA_TOP;
  const gap = count <= 4 ? 24 : count <= 7 ? 16 : 12;
  const rowH = Math.min(count <= 4 ? 150 : 112, (available - gap * (count - 1)) / count);
  const total = rowH * count + gap * (count - 1);
  return {
    rowH,
    gap,
    startY: ROWS_AREA_TOP + (available - total) / 2,
    scale: Math.min(1.3, rowH / 104),
  };
}
