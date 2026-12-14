import type { BarcodeLayout } from "@/features/barcode/lib/layout";

interface BarcodeCountSummaryProps {
  layout: BarcodeLayout;
}

export default function BarcodeCountSummary({
  layout,
}: BarcodeCountSummaryProps) {
  return (
    <section
      aria-label="Barcode counts"
      className="no-print w-full max-w-2xl rounded-xl border border-gray-200 bg-white text-gray-800 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-gray-100"
    >
      <details className="group">
        <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl px-4 py-3.5 transition-colors hover:bg-gray-50 dark:hover:bg-zinc-800/60">
          <span className="flex min-w-0 items-center gap-2 text-sm">
            <span className="font-semibold">
              {layout.barcodeCounts.length
                ? `${layout.barcodeCounts.length} unique IDs`
                : "No barcodes generated"}
            </span>
            <span aria-hidden="true" className="text-gray-400 dark:text-zinc-500">
              ·
            </span>
            <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              {layout.totalBarcodeCount} total
            </span>
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
            <span
              aria-hidden="true"
              className="inline-block w-3 text-center leading-none transition-transform group-open:rotate-90"
            >
              &gt;
            </span>
            <span>View counts and paper capacity</span>
          </span>
        </summary>
        <div className="space-y-4 border-t border-gray-100 px-4 py-4 dark:border-zinc-800">
          {layout.barcodeCounts.length === 0 ? (
            <p className="text-sm text-gray-500">No barcodes generated.</p>
          ) : (
            <ul className="grid max-h-32 grid-cols-2 gap-x-4 gap-y-1 overflow-y-auto text-sm sm:grid-cols-3">
              {layout.barcodeCounts.map((barcode) => (
                <li
                  key={barcode.id}
                  className="flex min-w-0 items-center justify-between gap-2"
                >
                  <span className="truncate font-medium" title={barcode.display}>
                    {barcode.display}
                  </span>
                  <span className="shrink-0 text-gray-500">x{barcode.count}</span>
                </li>
              ))}
            </ul>
          )}

          {layout.pageBarcodeCounts.length > 0 && (
            <div>
              <h3 className="mb-1 text-xs font-semibold text-gray-600 dark:text-gray-300">
                Counts per generated page
              </h3>
              <p className="text-sm">
                {layout.pageBarcodeCounts
                  .map((count, index) => `Page ${index + 1}: ${count}`)
                  .join("  |  ")}
              </p>
            </div>
          )}

          <div>
            <h3 className="mb-1 text-xs font-semibold text-gray-600 dark:text-gray-300">
              Capacity per page by paper type
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
              {layout.paperBarcodeCounts.map((paper) => (
                <li key={paper.id} className="flex items-center justify-between gap-2">
                  <span className="truncate" title={paper.label}>
                    {paper.id}
                  </span>
                  <span className="shrink-0 font-medium">
                    {paper.countPerPage}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </details>
    </section>
  );
}
