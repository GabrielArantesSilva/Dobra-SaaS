// src/lib/matrix2d.ts
export type Matrix<T> = T[][];

/**
 * Creates a matrix with the given number of rows and columns,
 * filling each cell with the optional default value.
 */
export function createMatrix<T>(rows: number, cols: number, defaultValue?: T): Matrix<T> {
  const matrix: Matrix<T> = [];
  for (let r = 0; r < rows; r++) {
    matrix[r] = [];
    for (let c = 0; c < cols; c++) {
      matrix[r][c] = defaultValue as any;
    }
  }
  return matrix;
}

/**
 * Fills a matrix with the result of the provided mapper function.
 * The mapper receives (row, col, matrix) and should return a value.
 */
export function fillMatrix<T>(matrix: Matrix<T>, mapper: (r: number, c: number, mat: Matrix<T>) => T): void {
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      matrix[r][c] = mapper(r, c, matrix);
    }
  }
}

/**
 * Returns a 2‑dimensional representation of the body‑fat classification bands.
 * The matrix rows correspond to the classification label order and columns
 * to the associated color band (for visual dashboards).
 */
export function getBodyFatBandMatrix() {
  // Labels from classification.ts
  const labels: readonly [string, string, string, string] = ['low', 'ideal', 'overweight', 'high'] as const;
  const colors: readonly [string, string, string, string] = [
    '#6E8FA8', // low
    '#0C7E54', // ideal
    '#C2810C', // overweight
    '#C2410C', // high
  ] as const;

  // Build a 2‑by‑4 matrix where each row is [label, color]
  return [
    [labels[0], colors[0]],
    [labels[1], colors[1]],
    [labels[2], colors[2]],
    [labels[3], colors[3]],
  ] as const;
}