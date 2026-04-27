import * as XLSX from "xlsx";
import { buildColumnMap, rowToLogicalObject, type LogicalMachineField } from "./machineDatabasePreset.js";

export interface ParsedMachineTable {
  headers: string[];
  rows: Record<string, string>[];
  columnMap: Record<string, LogicalMachineField | string>;
}

function sheetToMatrix(sheet: XLSX.WorkSheet): string[][] {
  const ref = sheet["!ref"];
  if (!ref) return [];
  const range = XLSX.utils.decode_range(ref);
  const grid: string[][] = [];
  for (let R = range.s.r; R <= range.e.r; R++) {
    const line: string[] = [];
    for (let C = range.s.c; C <= range.e.c; C++) {
      const addr = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = sheet[addr];
      let v = "";
      if (cell) {
        if (cell.w != null) v = String(cell.w);
        else if (cell.v != null) v = String(cell.v);
      }
      line.push(v);
    }
    grid.push(line);
  }
  return grid;
}

function matrixToObjects(matrix: string[][]): { headers: string[]; rows: Record<string, string>[] } {
  if (matrix.length === 0) return { headers: [], rows: [] };
  const headers = matrix[0].map((h) => h.trim());
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < matrix.length; i++) {
    const line = matrix[i];
    if (line.every((c) => String(c).trim() === "")) continue;
    const obj: Record<string, string> = {};
    headers.forEach((h, j) => {
      obj[h] = line[j] != null ? String(line[j]) : "";
    });
    rows.push(obj);
  }
  return { headers, rows };
}

export function parseMachineWorkbookArrayBuffer(
  buf: ArrayBuffer,
  fileName: string,
  customColumnMap: Record<string, string> | null,
): ParsedMachineTable {
  const wb = XLSX.read(buf, { type: "array" });
  const sheetName = wb.SheetNames[0] ?? "Sheet1";
  const sheet = wb.Sheets[sheetName];
  if (!sheet) {
    throw new Error(`No sheet found in ${fileName}`);
  }
  const matrix = sheetToMatrix(sheet);
  const { headers, rows } = matrixToObjects(matrix);
  const columnMap = buildColumnMap(headers, customColumnMap);
  const logicalRows = rows.map((r) => rowToLogicalObject(r, columnMap));
  return { headers, rows: logicalRows, columnMap };
}

export function parseMachineCsvText(
  text: string,
  fileName: string,
  customColumnMap: Record<string, string> | null,
): ParsedMachineTable {
  const wb = XLSX.read(text, { type: "string" });
  const sheetName = wb.SheetNames[0] ?? "Sheet1";
  const sheet = wb.Sheets[sheetName];
  if (!sheet) throw new Error(`No CSV content in ${fileName}`);
  const matrix = sheetToMatrix(sheet);
  const { headers, rows } = matrixToObjects(matrix);
  const columnMap = buildColumnMap(headers, customColumnMap);
  const logicalRows = rows.map((r) => rowToLogicalObject(r, columnMap));
  return { headers, rows: logicalRows, columnMap };
}
