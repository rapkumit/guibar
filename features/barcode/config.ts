export const PAPER_SIZES = {
  A4: { widthMm: 210, heightMm: 297, label: "A4 (210 x 297 mm)" },
  Letter: { widthMm: 216, heightMm: 279, label: "Letter (8.5 x 11 in)" },
  Legal: { widthMm: 216, heightMm: 356, label: "Legal (8.5 x 14 in)" },
  A3: { widthMm: 297, heightMm: 420, label: "A3 (297 x 420 mm)" },
};

export type BarcodeOrder = "columns" | "rows";

export const BARCODE_FORMATS = [
  { value: "CODE128", label: "Code 128" },
  { value: "CODE128A", label: "Code 128 A" },
  { value: "CODE128B", label: "Code 128 B" },
  { value: "CODE128C", label: "Code 128 C" },
  { value: "EAN13", label: "EAN-13" },
  { value: "EAN8", label: "EAN-8" },
  { value: "EAN5", label: "EAN-5" },
  { value: "EAN2", label: "EAN-2" },
  { value: "UPC", label: "UPC-A" },
  { value: "UPCE", label: "UPC-E" },
  { value: "ITF", label: "ITF" },
  { value: "ITF14", label: "ITF-14" },
  { value: "MSI", label: "MSI" },
  { value: "MSI10", label: "MSI 10" },
  { value: "MSI11", label: "MSI 11" },
  { value: "MSI1010", label: "MSI 1010" },
  { value: "MSI1110", label: "MSI 1110" },
  { value: "pharmacode", label: "Pharmacode" },
  { value: "codabar", label: "Codabar" },
  { value: "CODE39", label: "Code 39" },
  { value: "CODE93", label: "Code 93" },
  { value: "CODE93FullASCII", label: "Code 93 Full ASCII" },
] as const;

export const BARCODE_TEXT_FONTS = [
  { value: "default", label: "Current defaults" },
  { value: "Arial", label: "Arial" },
  { value: "Georgia", label: "Georgia" },
  { value: "Times New Roman", label: "Times New Roman" },
  { value: "Courier New", label: "Courier New" },
  { value: "Verdana", label: "Verdana" },
  { value: "Tahoma", label: "Tahoma" },
  { value: "Trebuchet MS", label: "Trebuchet MS" },
] as const;

export type BarcodeFormat = (typeof BARCODE_FORMATS)[number]["value"];
export type BarcodeTextPosition = "top" | "bottom";
export type BarcodeTextFontFamily =
  | (typeof BARCODE_TEXT_FONTS)[number]["value"]
  | `custom:${string}`;

export interface ImportedBarcodeFont {
  id: string;
  name: string;
  fontFamily: string;
}

export interface BarcodeSettings {
  prefix: string;
  suffix: string;
  startVal: number;
  endVal: number;
  increment: number;
  barcodeFormat: BarcodeFormat;
  showBarcodeText: boolean;
  barcodeTextPosition: BarcodeTextPosition;
  barcodeTextSize: number;
  textFontFamily: BarcodeTextFontFamily;
  extraLabelTextSize: number;
  paperType: keyof typeof PAPER_SIZES;
  barcodeOrder: BarcodeOrder;
  marginCm: number;
  pcsPerCode: number;
  barcodeWidthCm: number;
  barcodeHeightCm: number;
  paddingCm: number;
  barcodeGapCm: number;
  sequenceModifiers: { ids: string; copies?: number; text: string }[];
}

export const DEFAULT_BARCODE_SETTINGS: BarcodeSettings = {
  prefix: "A-",
  suffix: "-Z",
  startVal: 1,
  endVal: 10,
  increment: 1,
  barcodeFormat: "ITF",
  showBarcodeText: true,
  barcodeTextPosition: "bottom",
  barcodeTextSize: 12,
  textFontFamily: "default",
  extraLabelTextSize: 10,
  paperType: "A4",
  barcodeOrder: "columns",
  marginCm: 1,
  pcsPerCode: 16,
  barcodeWidthCm: 3,
  barcodeHeightCm: 2,
  paddingCm: 0.1,
  barcodeGapCm: 0.2,
  sequenceModifiers: [],
};
