"use client";

import type { ChangeEvent } from "react";
import { PAPER_SIZES, type BarcodeSettings } from "@/features/barcode/config";
import SequenceModifierEditor from "@/features/barcode/components/SequenceModifierEditor";

interface BarcodeSettingsFormProps {
  settings: BarcodeSettings;
  onSettingsChange: (changes: Partial<BarcodeSettings>) => void;
}

function getNormalizedNumber(event: ChangeEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  if (!input.value) return 0;

  const numberParts = input.value.match(/^(-?)(\d*)(\.\d*)?$/);
  const normalized = numberParts
    ? `${numberParts[1]}${
        numberParts[2].replace(/^0+(?=\d)/, "") || "0"
      }${numberParts[3] ?? ""}`
    : input.value;
  if (input.value !== normalized) input.value = normalized;
  return Number(normalized);
}

export default function BarcodeSettingsForm({
  settings,
  onSettingsChange,
}: BarcodeSettingsFormProps) {
  const updateSettings = (changes: Partial<BarcodeSettings>) => {
    onSettingsChange(changes);
  };

  return (
    <div className="flex flex-col gap-3">
      <details
        open
        className="group rounded-xl border border-gray-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
      >
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 dark:text-gray-100 dark:hover:bg-zinc-800/60">
          <span
            aria-hidden="true"
            className="inline-block w-3 shrink-0 text-center leading-none transition-transform group-open:rotate-90"
          >
            &gt;
          </span>
          <span>Generate sequence</span>
        </summary>
        <div className="space-y-4 border-t border-gray-200 p-4 dark:border-zinc-700">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-600 dark:text-zinc-300">Prefix</label>
              <input
                type="text"
                value={settings.prefix}
                onChange={(event) => updateSettings({ prefix: event.target.value })}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-600 dark:text-zinc-300">Suffix</label>
              <input
                type="text"
                value={settings.suffix}
                onChange={(event) => updateSettings({ suffix: event.target.value })}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-600 dark:text-zinc-300">Start value</label>
              <input
                type="number"
                value={settings.startVal}
                onChange={(event) =>
                  updateSettings({ startVal: getNormalizedNumber(event) })
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-600 dark:text-zinc-300">End value</label>
              <input
                type="number"
                value={settings.endVal}
                onChange={(event) =>
                  updateSettings({ endVal: getNormalizedNumber(event) })
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-600 dark:text-zinc-300">Increment</label>
              <input
                type="number"
                value={settings.increment}
                onChange={(event) =>
                  updateSettings({ increment: getNormalizedNumber(event) })
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
          </div>
        </div>
      </details>

      <details className="group rounded-xl border border-gray-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 dark:text-gray-100 dark:hover:bg-zinc-800/60">
          <span
            aria-hidden="true"
            className="inline-block w-3 shrink-0 text-center leading-none transition-transform group-open:rotate-90"
          >
            &gt;
          </span>
          <span>Sheet layout</span>
        </summary>
        <div className="space-y-4 border-t border-gray-200 p-4 dark:border-zinc-700">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-600 dark:text-zinc-300">Paper size</label>
            <select
              value={settings.paperType}
              onChange={(event) =>
                updateSettings({
                  paperType: event.target.value as keyof typeof PAPER_SIZES,
                })
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-sans text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
            >
              {Object.entries(PAPER_SIZES).map(([key, config]) => (
                <option key={key} value={key} className="font-sans">
                  {config.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="barcode-order"
              className="block text-xs font-semibold text-gray-600 dark:text-zinc-300"
            >
              Barcode order
            </label>
            <select
              id="barcode-order"
              value={settings.barcodeOrder}
              onChange={(event) =>
                updateSettings({
                  barcodeOrder:
                    event.target.value as BarcodeSettings["barcodeOrder"],
                })
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-sans text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="columns">Down columns</option>
              <option value="rows">Across rows</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-600 dark:text-zinc-300">Page margin (cm)</label>
            <input
              type="number"
              step="0.1"
              value={settings.marginCm}
              onChange={(event) =>
                updateSettings({ marginCm: getNormalizedNumber(event) })
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>
        </div>
      </details>

      <details className="group rounded-xl border border-gray-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 dark:text-gray-100 dark:hover:bg-zinc-800/60">
          <span
            aria-hidden="true"
            className="inline-block w-3 shrink-0 text-center leading-none transition-transform group-open:rotate-90"
          >
            &gt;
          </span>
          <span>Barcode/tag layout</span>
        </summary>
        <div className="space-y-4 border-t border-gray-200 p-4 dark:border-zinc-700">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-600 dark:text-zinc-300">Tag gap (cm)</label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={settings.barcodeGapCm}
                onChange={(event) =>
                  updateSettings({ barcodeGapCm: getNormalizedNumber(event) })
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-600 dark:text-zinc-300">Copies per ID</label>
              <input
                type="number"
                min="1"
                value={settings.pcsPerCode}
                onChange={(event) =>
                  updateSettings({ pcsPerCode: getNormalizedNumber(event) })
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-600 dark:text-zinc-300">Tag width (cm)</label>
              <input
                type="number"
                step="0.1"
                value={settings.barcodeWidthCm}
                onChange={(event) =>
                  updateSettings({ barcodeWidthCm: getNormalizedNumber(event) })
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-600 dark:text-zinc-300">Tag height (cm)</label>
              <input
                type="number"
                step="0.1"
                value={settings.barcodeHeightCm}
                onChange={(event) =>
                  updateSettings({ barcodeHeightCm: getNormalizedNumber(event) })
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-600 dark:text-zinc-300">Tag padding (cm)</label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={settings.paddingCm}
                onChange={(event) =>
                  updateSettings({ paddingCm: getNormalizedNumber(event) })
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
          </div>
        </div>
      </details>
      <SequenceModifierEditor
        settings={settings}
        onSettingsChange={onSettingsChange}
      />
    </div>
  );
}
