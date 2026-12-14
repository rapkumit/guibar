"use client";

import BarcodeTag from "@/features/barcode/components/BarcodeTag";
import BarcodeCountSummary from "@/features/barcode/components/BarcodeCountSummary";
import { PAPER_SIZES, type BarcodeSettings } from "@/features/barcode/config";
import { matchesBarcodeId } from "@/features/barcode/lib/labels";
import type { BarcodeLayout } from "@/features/barcode/lib/layout";

interface BarcodePreviewProps {
  settings: BarcodeSettings;
  layout: BarcodeLayout;
  fontFamilyForRendering: string;
}

export default function BarcodePreview({
  settings,
  layout,
  fontFamilyForRendering,
}: BarcodePreviewProps) {
  const selectedPaper = PAPER_SIZES[settings.paperType];

  return (
    <>
      <style>{`
        @page {
          size: ${selectedPaper.widthMm}mm ${selectedPaper.heightMm}mm;
          margin: 0;
        }
        @media print {
          html, body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
            overflow: visible !important;
          }

          .print-root {
            display: block !important;
            height: auto !important;
            overflow: visible !important;
          }

          .print-preview {
            display: block !important;
            height: auto !important;
            overflow: visible !important;
            padding: 0 !important;
          }

          aside, button {
            display: none !important;
          }

          .no-print {
            display: none !important;
          }

          .print-page {
            display: block !important;
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            zoom: 1 !important;
            width: ${selectedPaper.widthMm}mm !important;
            height: ${selectedPaper.heightMm}mm !important;
            overflow: hidden !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: always !important;
            break-after: page !important;
            box-sizing: border-box !important;
          }

          .print-page:last-child {
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
        }
      `}</style>

      <main className="print-preview @container flex min-w-0 flex-1 flex-col items-center gap-5 overflow-auto bg-zinc-100 p-3 sm:p-5 xl:gap-6 xl:p-8 dark:bg-zinc-950">
        <BarcodeCountSummary layout={layout} />
        {layout.pages.length === 0 ? (
          <div
            style={{
              width: `${layout.paperWidthPx}px`,
              height: `${layout.paperHeightPx}px`,
            }}
            className="flex items-center justify-center rounded-sm border border-gray-400 bg-white text-gray-400 shadow-lg"
          >
            No barcodes to preview. Check the sequence range and copy counts.
          </div>
        ) : (
          layout.pages.map((pageItems, pageIdx) => (
            <div
              key={pageIdx}
              style={{
                width: `${layout.paperWidthPx}px`,
                height: `${layout.paperHeightPx}px`,
                padding: `${layout.marginPx}px`,
                zoom: `min(1, calc(100cqw / ${layout.paperWidthPx}px))`,
              }}
              className="print-page box-border rounded-sm border border-gray-400 bg-white text-black shadow-lg transition-all"
            >
              <div
                style={{
                  ...(settings.barcodeOrder === "rows"
                    ? { width: `${layout.printableWidthPx}px` }
                    : {}),
                  height: `${layout.printableHeightPx}px`,
                  gap: `${layout.gapPx}px`,
                }}
                className={`flex flex-wrap content-start items-start ${
                  settings.barcodeOrder === "rows" ? "flex-row" : "flex-col"
                }`}
              >
                {pageItems.map((item, itemIdx) => (
                  <BarcodeTag
                    key={`${pageIdx}-${itemIdx}`}
                    value={item.numStr}
                    displayValue={item.display}
                    barcodeFormat={settings.barcodeFormat}
                    showBarcodeText={settings.showBarcodeText}
                    barcodeTextPosition={settings.barcodeTextPosition}
                    barcodeTextSize={settings.barcodeTextSize}
                    fontFamilyForRendering={fontFamilyForRendering}
                    extraLabelTextSize={settings.extraLabelTextSize}
                    widthPx={layout.itemWidthPx}
                    heightPx={layout.itemHeightPx}
                    paddingCm={settings.paddingCm}
                    extraLabelText={
                      settings.sequenceModifiers.find((label) =>
                        matchesBarcodeId(label.ids, item.numStr)
                      )?.text
                    }
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </main>
    </>
  );
}
