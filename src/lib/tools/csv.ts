/**
 * Minimal, dependency-free CSV serialisation.
 *
 * Cells are quoted when needed and protected against spreadsheet formula
 * injection (cells starting with =, +, -, @, tab or carriage return are
 * prefixed with an apostrophe), because exported files may contain text the
 * visitor typed.
 */
export type CsvCell = string | number | null | undefined;

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export function escapeCsvCell(value: CsvCell): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "";
  }
  let text = value;
  if (FORMULA_PREFIX.test(text)) text = `'${text}`;
  if (/[",\n\r;]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(rows: CsvCell[][]): string {
  // Prefix with a BOM so spreadsheet apps detect UTF-8 (accents in pt-PT).
  return "﻿" + rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n");
}
