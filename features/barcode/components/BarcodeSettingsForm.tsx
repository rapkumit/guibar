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
    <>
      <section className="rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-zinc-700 dark:bg-zinc-800/50">
        <h2 className="mb-3 text-base font-bold">Generate sequence</h2>
        <div className="mb-3 grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-semibold text-gray-500">Prefix</label>
            <input
              type="text"
              value={settings.prefix}
              onChange={(event) => updateSettings({ prefix: event.target.value })}
              className="w-full rounded border px-2 py-1 text-sm dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500">Suffix</label>
            <input
              type="text"
              value={settings.suffix}
              onChange={(event) => updateSettings({ suffix: event.target.value })}
              className="w-full rounded border px-2 py-1 text-sm dark:bg-zinc-800"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-semibold text-gray-500">Start value</label>
            <input
              type="number"
              value={settings.startVal}
              onChange={(event) =>
                updateSettings({ startVal: getNormalizedNumber(event) })
              }
              className="w-full rounded border px-2 py-1 text-sm dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500">End value</label>
            <input
              type="number"
              value={settings.endVal}
              onChange={(event) =>
                updateSettings({ endVal: getNormalizedNumber(event) })
              }
              className="w-full rounded border px-2 py-1 text-sm dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500">Increment</label>
            <input
              type="number"
              value={settings.increment}
              onChange={(event) =>
                updateSettings({ increment: getNormalizedNumber(event) })
              }
              className="w-full rounded border px-2 py-1 text-sm dark:bg-zinc-800"
            />
          </div>
        </div>
      </section>

      <section className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-zinc-700 dark:bg-zinc-800/50">
        <h2 className="text-base font-bold">Sheet &amp; tag layout</h2>
        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-500">Paper size</label>
          <select
            value={settings.paperType}
            onChange={(event) =>
              updateSettings({
                paperType: event.target.value as keyof typeof PAPER_SIZES,
              })
            }
            className="w-full rounded border px-2 py-1.5 text-sm dark:bg-zinc-800"
          >
            {Object.entries(PAPER_SIZES).map(([key, config]) => (
              <option key={key} value={key}>
                {config.label}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-500">Page margin (cm)</label>
            <input
              type="number"
              step="0.1"
              value={settings.marginCm}
              onChange={(event) =>
                updateSettings({ marginCm: getNormalizedNumber(event) })
              }
              className="w-full rounded border px-2 py-1 text-sm dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-500">Tag gap (cm)</label>
            <input
              type="number"
              step="0.05"
              min="0"
              value={settings.barcodeGapCm}
              onChange={(event) =>
                updateSettings({ barcodeGapCm: getNormalizedNumber(event) })
              }
              className="w-full rounded border px-2 py-1 text-sm dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-500">Copies per ID</label>
            <input
              type="number"
              min="1"
              value={settings.pcsPerCode}
              onChange={(event) =>
                updateSettings({ pcsPerCode: getNormalizedNumber(event) })
              }
              className="w-full rounded border px-2 py-1 text-sm dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-500">Tag width (cm)</label>
            <input
              type="number"
              step="0.1"
              value={settings.barcodeWidthCm}
              onChange={(event) =>
                updateSettings({ barcodeWidthCm: getNormalizedNumber(event) })
              }
              className="w-full rounded border px-2 py-1 text-sm dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-500">Tag height (cm)</label>
            <input
              type="number"
              step="0.1"
              value={settings.barcodeHeightCm}
              onChange={(event) =>
                updateSettings({ barcodeHeightCm: getNormalizedNumber(event) })
              }
              className="w-full rounded border px-2 py-1 text-sm dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-500">Tag padding (cm)</label>
            <input
              type="number"
              step="0.05"
              min="0"
              value={settings.paddingCm}
              onChange={(event) =>
                updateSettings({ paddingCm: getNormalizedNumber(event) })
              }
              className="w-full rounded border px-2 py-1 text-sm dark:bg-zinc-800"
            />
          </div>
        </div>
      </section>
      <SequenceModifierEditor
        settings={settings}
        onSettingsChange={onSettingsChange}
      />
    </>
  );
}
