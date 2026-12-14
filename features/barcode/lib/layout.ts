import { PAPER_SIZES, type BarcodeSettings } from "@/features/barcode/config";
import { findLastMatchingBarcodeId } from "@/features/barcode/lib/labels";

export interface BarcodeItem {
  numStr: string;
  display: string;
}

export interface BarcodeLayout {
  paperWidthPx: number;
  paperHeightPx: number;
  printableWidthPx: number;
  printableHeightPx: number;
  marginPx: number;
  gapPx: number;
  itemWidthPx: number;
  itemHeightPx: number;
  pages: BarcodeItem[][];
  pageBarcodeCounts: number[];
  paperBarcodeCounts: {
    id: keyof typeof PAPER_SIZES;
    label: string;
    countPerPage: number;
  }[];
  barcodeCounts: { id: string; display: string; count: number }[];
  totalBarcodeCount: number;
}

const cmToPx = (cm: number) => Math.round(cm * 37.795);
const mmToPx = (mm: number) => Math.round(mm * 3.7795);

function countBarcodesPerPage(
  paperWidthMm: number,
  paperHeightMm: number,
  settings: BarcodeSettings
): number {
  const paperWidthPx = mmToPx(paperWidthMm);
  const paperHeightPx = mmToPx(paperHeightMm);
  const marginPx = cmToPx(Math.max(0, settings.marginCm));
  const gapPx = cmToPx(Math.max(0, settings.barcodeGapCm));
  const itemWidthPx = cmToPx(settings.barcodeWidthCm);
  const itemHeightPx = cmToPx(settings.barcodeHeightCm);

  if (itemWidthPx <= 0 || itemHeightPx <= 0) return 0;

  const printableWidthPx = paperWidthPx - marginPx * 2;
  const printableHeightPx = paperHeightPx - marginPx * 2;
  if (printableWidthPx <= 0 || printableHeightPx <= 0) return 0;

  const rowsPerPage = Math.max(
    1,
    Math.floor((printableHeightPx + gapPx) / (itemHeightPx + gapPx))
  );
  const colsPerPage = Math.max(
    1,
    Math.floor((printableWidthPx + gapPx) / (itemWidthPx + gapPx))
  );

  return rowsPerPage * colsPerPage;
}

export function createBarcodeLayout(
  settings: BarcodeSettings,
  sequence: string[]
): BarcodeLayout {
  const paper = PAPER_SIZES[settings.paperType];
  const paperWidthPx = mmToPx(paper.widthMm);
  const paperHeightPx = mmToPx(paper.heightMm);
  const marginPx = cmToPx(settings.marginCm);
  const gapPx = cmToPx(settings.barcodeGapCm);
  const itemWidthPx = cmToPx(settings.barcodeWidthCm);
  const itemHeightPx = cmToPx(settings.barcodeHeightCm);
  const printableWidthPx = paperWidthPx - marginPx * 2;
  const printableHeightPx = paperHeightPx - marginPx * 2;

  const rowsPerPage = Math.max(
    1,
    Math.floor((printableHeightPx + gapPx) / (itemHeightPx + gapPx))
  );
  const colsPerPage = Math.max(
    1,
    Math.floor((printableWidthPx + gapPx) / (itemWidthPx + gapPx))
  );

  const allItems: BarcodeItem[] = [];
  const barcodeCounts: BarcodeLayout["barcodeCounts"] = [];
  sequence.forEach((numStr) => {
    const modifier = findLastMatchingBarcodeId(
      settings.sequenceModifiers,
      numStr
    );
    const copies =
      modifier &&
      modifier.copies !== undefined &&
      Number.isFinite(modifier.copies)
        ? Math.max(0, Math.floor(modifier.copies))
        : settings.pcsPerCode;

    if (copies > 0) {
      barcodeCounts.push({
        id: numStr,
        display: `${settings.prefix}${numStr}${settings.suffix}`,
        count: copies,
      });
    }

    for (let copy = 0; copy < copies; copy++) {
      allItems.push({
        numStr,
        display: `${settings.prefix}${numStr}${settings.suffix}`,
      });
    }
  });

  const itemsPerPageCount = rowsPerPage * colsPerPage;
  const pages: BarcodeItem[][] = [];
  for (let index = 0; index < allItems.length; index += itemsPerPageCount) {
    pages.push(allItems.slice(index, index + itemsPerPageCount));
  }

  const pageBarcodeCounts = pages.map((page) => page.length);
  const paperBarcodeCounts = Object.entries(PAPER_SIZES).map(
    ([id, paper]) => ({
      id: id as keyof typeof PAPER_SIZES,
      label: paper.label,
      countPerPage: countBarcodesPerPage(
        paper.widthMm,
        paper.heightMm,
        settings
      ),
    })
  );

  return {
    paperWidthPx,
    paperHeightPx,
    printableWidthPx,
    printableHeightPx,
    marginPx,
    gapPx,
    itemWidthPx,
    itemHeightPx,
    pages,
    pageBarcodeCounts,
    paperBarcodeCounts,
    barcodeCounts,
    totalBarcodeCount: allItems.length,
  };
}
