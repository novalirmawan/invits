import "server-only";
import { strToU8, zipSync } from "fflate";

/** `Date` ditulis sebagai tanggal Excel dalam WIB. */
export type Cell = string | number | Date | null;
export type Sheet = {
  /** Maksimal 31 huruf, tanpa tanda : \ / ? * [ ] */
  name: string;
  /** `isText`: isian berikutnya di Excel dibaca sebagai teks, bukan angka */
  columns: { title: string; width: number; isText?: boolean }[];
  rows: Cell[][];
};

const HEADER = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n`;
const MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const OFFICE =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PACKAGE = "http://schemas.openxmlformats.org/package/2006";
const SHEET_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml";

// Nomor urut di <cellXfs> dalam styles.xml.
const STYLE = { text: 0, title: 1, date: 2, textOnly: 3 };

const styles = `${HEADER}<styleSheet xmlns="${MAIN}">
<numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy\\ hh:mm"/></numFmts>
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF593B2D"/></patternFill></fill></fills>
<borders count="1"><border/></borders>
<cellStyleXfs count="1"><xf/></cellStyleXfs>
<cellXfs count="4"><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="164" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="left" vertical="top"/></xf><xf numFmtId="49" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

function escapeXml(text: string): string {
  return (
    text
      .toWellFormed()
      // Karakter kontrol membuat Excel menganggap filenya rusak.
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
      // Excel membaca _x0041_ sebagai huruf A, jadi garis bawahnya disamarkan.
      .replace(/_(?=x[0-9a-f]{4}_)/gi, "_x005F_")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
  );
}

/** Kolom ke-0 menjadi "A". Cukup untuk 26 kolom. */
const letter = (column: number) => String.fromCharCode(65 + column);

function cellXml(cell: Cell, ref: string, style = STYLE.text): string {
  if (cell === null || cell === "") return "";
  if (cell instanceof Date) {
    // Excel menghitung hari sejak 30 Desember 1899, tanpa zona waktu.
    const jakarta = cell.getTime() + 7 * 60 * 60 * 1000;
    return `<c r="${ref}" s="${STYLE.date}"><v>${jakarta / 86_400_000 + 25_569}</v></c>`;
  }
  if (typeof cell === "number") {
    return `<c r="${ref}" s="${style}"><v>${cell}</v></c>`;
  }
  // Selalu ditulis sebagai teks, jadi isian tamu yang diawali = tidak pernah
  // dijalankan sebagai rumus.
  return `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(cell)}</t></is></c>`;
}

function sheetXml({ columns, rows }: Sheet): string {
  const rowXml = (cells: Cell[], row: number, style?: number) =>
    `<row r="${row}">${cells
      .map((cell, column) => cellXml(cell, `${letter(column)}${row}`, style))
      .join("")}</row>`;
  const lastCell = `${letter(columns.length - 1)}${rows.length + 1}`;
  return `${HEADER}<worksheet xmlns="${MAIN}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${columns
    .map(
      ({ width, isText }, index) =>
        `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"${isText ? ` style="${STYLE.textOnly}"` : ""}/>`,
    )
    .join("")}</cols><sheetData>${rowXml(
    columns.map(({ title }) => title),
    1,
    STYLE.title,
  )}${rows
    .map((cells, index) => rowXml(cells, index + 2))
    .join("")}</sheetData><autoFilter ref="A1:${lastCell}"/></worksheet>`;
}

/** Buat file .xlsx. Baris judulnya tetap terlihat saat digulir. */
export function createXlsx(sheets: Sheet[]): Uint8Array<ArrayBuffer> {
  const numbered = sheets.map((sheet, index) => ({ sheet, no: index + 1 }));
  const files: Record<string, string> = {
    "[Content_Types].xml": `${HEADER}<Types xmlns="${PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${SHEET_TYPE}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${SHEET_TYPE}.styles+xml"/>${numbered
      .map(
        ({ no }) =>
          `<Override PartName="/xl/worksheets/sheet${no}.xml" ContentType="${SHEET_TYPE}.worksheet+xml"/>`,
      )
      .join("")}</Types>`,
    "_rels/.rels": `${HEADER}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${OFFICE}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${HEADER}<workbook xmlns="${MAIN}" xmlns:r="${OFFICE}"><sheets>${numbered
      .map(
        ({ sheet, no }) =>
          `<sheet name="${escapeXml(sheet.name)}" sheetId="${no}" r:id="rId${no}"/>`,
      )
      .join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `${HEADER}<Relationships xmlns="${PACKAGE}/relationships">${numbered
      .map(
        ({ no }) =>
          `<Relationship Id="rId${no}" Type="${OFFICE}/worksheet" Target="worksheets/sheet${no}.xml"/>`,
      )
      .join(
        "",
      )}<Relationship Id="rId${sheets.length + 1}" Type="${OFFICE}/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": styles,
  };
  for (const { sheet, no } of numbered) {
    files[`xl/worksheets/sheet${no}.xml`] = sheetXml(sheet);
  }
  return zipSync(
    Object.fromEntries(
      Object.entries(files).map(([path, text]) => [path, strToU8(text)]),
    ),
  );
}

export function xlsxResponse(fileName: string, sheets: Sheet[]): Response {
  return new Response(createXlsx(sheets), {
    headers: {
      "Content-Type": `${SHEET_TYPE}.sheet`,
      "Content-Disposition": `attachment; filename="${fileName}.xlsx"`,
      // Berisi data pribadi tamu.
      "Cache-Control": "private, no-store",
    },
  });
}
