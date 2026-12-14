"use client";

import { useState } from "react";
import type { BarcodeLayout } from "@/features/barcode/lib/layout";

interface BarcodeCountSummaryProps {
  layout: BarcodeLayout;
}

export default function BarcodeCountSummary({
  layout,
}: BarcodeCountSummaryProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section
      aria-label="Barcode counts"
      className="no-print sticky top-0 z-30 max-h-[calc(100dvh-3rem)] w-full max-w-2xl shrink-0 overflow-y-auto rounded-xl border border-gray-200 bg-white text-gray-800 shadow-md dark:border-zinc-700 dark:bg-zinc-900 dark:text-gray-100"
    >
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls="barcode-count-details"
        onClick={() => setIsExpanded((expanded) => !expanded)}
        className={`sticky top-0 z-10 flex w-full cursor-pointer flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-white px-4 py-3.5 transition-colors hover:bg-gray-50 dark:bg-zinc-900 dark:hover:bg-zinc-800 ${
          isExpanded
            ? "rounded-t-xl border-b border-gray-100 dark:border-zinc-800"
            : "rounded-xl"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2 text-sm">
          <span className="font-semibold tabular-nums">
            {layout.barcodeCounts.length
              ? `${layout.barcodeCounts.length} unique IDs`
              : "No barcodes generated"}
          </span>
          <span aria-hidden="true" className="text-gray-400 dark:text-zinc-500">
            ·
          </span>
          <span className="font-semibold tabular-nums">
            {layout.totalBarcodeCount} total
          </span>
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
          <span
            aria-hidden="true"
            className={`inline-block w-3 text-center leading-none transition-transform ${
              isExpanded ? "rotate-90" : ""
            }`}
          >
            &gt;
          </span>
          <span>View counts and paper capacity</span>
        </span>
      </button>
      <section
        id="barcode-count-details"
        aria-label="Barcode count details"
        className={`space-y-4 px-4 py-4 ${
          isExpanded ? "block" : "hidden"
        }`}
      >
        {layout.barcodeCounts.length === 0 ? (
          <p className="text-sm text-gray-500">No barcodes generated.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
            {layout.barcodeCounts.map((barcode) => (
              <li
                key={barcode.id}
                className="flex min-w-0 items-center justify-between gap-2 rounded-md bg-gray-50 px-3 py-2 dark:bg-zinc-800/60"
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
            <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
              {layout.pageBarcodeCounts.map((count, index) => (
                <li
                  key={index}
                  className="flex items-center justify-between gap-2 rounded-md bg-gray-50 px-3 py-2 dark:bg-zinc-800/60"
                >
                  <span>Page {index + 1}</span>
                  <span className="font-medium tabular-nums">{count}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <h3 className="mb-1 text-xs font-semibold text-gray-600 dark:text-gray-300">
            Capacity per page by paper type
          </h3>
          <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
            {layout.paperBarcodeCounts.map((paper) => (
              <li
                key={paper.id}
                className="flex items-center justify-between gap-2 rounded-md bg-gray-50 px-3 py-2 dark:bg-zinc-800/60"
              >
                <span className="truncate" title={paper.label}>
                  {paper.id}
                </span>
                <span className="shrink-0 font-medium tabular-nums">
                  {paper.countPerPage}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </section>
  );
}
