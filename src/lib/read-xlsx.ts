import type { SheetRow } from "./guest-import";

export const MAX_XLSX_BYTES = 5 * 1024 * 1024;
const MAX_COLUMNS = 50;

/** Pesannya langsung ditampilkan ke pengguna. */
export class XlsxError extends Error {}

const all = (parent: Document | Element, name: string) =>
  Array.from(parent.getElementsByTagNameNS("*", name));

const attribute = (element: Element, name: string) =>
  Array.from(element.attributes).find((item) => item.localName === name)?.value;

/** Teks dalam <si> atau <is>, tanpa cara baca huruf Jepang (<rPh>). */
const richText = (element: Element) =>
  all(element, "t")
    .filter((text) => text.parentElement?.localName !== "rPh")
    .map((text) => text.textContent)
    .join("");

/** "C12" menjadi 2, atau `undefined` kalau tidak tertulis. */
function columnIndex(ref: string | null): number | undefined {
  const letters = ref?.match(/^[A-Z]+/)?.[0];
  if (!letters) return undefined;
  let index = 0;
  for (const letter of letters) {
    index = index * 26 + letter.charCodeAt(0) - 64;
  }
  return index - 1;
}

function cellText(cell: Element, sharedTexts: string[]): string {
  const type = cell.getAttribute("t");
  if (type === "inlineStr") return richText(cell);
  const value = all(cell, "v")[0]?.textContent ?? "";
  if (type === "s") return sharedTexts[Number(value)] ?? "";
  if (type === "e") return "";
  // Nomor HP yang tersimpan sebagai angka bisa tertulis 6.2812345678E12.
  if (/^-?[\d.]+E[+-]?\d+$/i.test(value)) return Number(value).toFixed(0);
  return value;
}

/** Baca semua lembar file .xlsx di browser. */
export async function readXlsx(file: File): Promise<SheetRow[][]> {
  if (file.size > MAX_XLSX_BYTES) {
    throw new XlsxError("File terlalu besar. Maksimal 5 MB.");
  }
  const [{ unzipSync, strFromU8 }, buffer] = await Promise.all([
    import("fflate"),
    file.arrayBuffer(),
  ]);

  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(new Uint8Array(buffer), {
      filter: ({ name, originalSize }) =>
        /\.(xml|rels)$/.test(name) && originalSize < 50 * 1024 * 1024,
    });
  } catch {
    files = {};
  }
  const parse = (path: string) => {
    const data = files[path];
    return (
      data &&
      new DOMParser().parseFromString(strFromU8(data), "application/xml")
    );
  };
  const workbook = parse("xl/workbook.xml");
  const relations = parse("xl/_rels/workbook.xml.rels");
  if (!workbook || !relations) {
    throw new XlsxError(
      "File ini tidak bisa dibaca. Pastikan file-nya Excel (.xlsx) dan tidak dikunci password.",
    );
  }

  const targets = new Map(
    all(relations, "Relationship").map((relation) => [
      relation.getAttribute("Id"),
      relation.getAttribute("Target") ?? "",
    ]),
  );
  const shared = parse("xl/sharedStrings.xml");
  const sharedTexts = shared ? all(shared, "si").map(richText) : [];

  return all(workbook, "sheet").map((sheet) => {
    const target = targets.get(attribute(sheet, "id") ?? null) ?? "";
    const page = parse(
      target.startsWith("/") ? target.slice(1) : `xl/${target}`,
    );
    let previousRow = 0;
    return (page ? all(page, "row") : []).map((element) => {
      const row = Number(element.getAttribute("r")) || previousRow + 1;
      previousRow = row;
      const cells: string[] = [];
      for (const cell of all(element, "c")) {
        const column = columnIndex(cell.getAttribute("r")) ?? cells.length;
        if (column >= MAX_COLUMNS) break;
        while (cells.length < column) cells.push("");
        cells[column] = cellText(cell, sharedTexts);
      }
      return { row, cells };
    });
  });
}
