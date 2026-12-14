"use client";

import type { BarcodeSettings } from "@/features/barcode/config";

interface SequenceModifierEditorProps {
  settings: BarcodeSettings;
  onSettingsChange: (changes: Partial<BarcodeSettings>) => void;
}

export default function SequenceModifierEditor({
  settings,
  onSettingsChange,
}: SequenceModifierEditorProps) {
  return (
    <details className="group/sequence-modifier rounded-xl border border-gray-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 dark:text-gray-100 dark:hover:bg-zinc-800/60">
        <span
          aria-hidden="true"
          className="inline-block w-3 shrink-0 text-center leading-none transition-transform group-open/sequence-modifier:rotate-90"
        >
          &gt;
        </span>
        <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span>Sequence modifier</span>
          <span className="text-xs font-normal text-gray-500 dark:text-zinc-400">
            {settings.sequenceModifiers.length
              ? `${settings.sequenceModifiers.length} ${
                  settings.sequenceModifiers.length === 1 ? "rule" : "rules"
                }`
              : "Optional"}
          </span>
        </span>
      </summary>
      <div className="space-y-3 border-t border-gray-200 p-4 dark:border-zinc-700">
        <p className="text-xs text-gray-500">
          IDs/ranges apply only to the generated sequence. Later matching rules
          override earlier copy counts. Blank copies uses the default per ID; 0
          omits the ID.
        </p>
        {settings.sequenceModifiers.map((modifier, index) => (
          <div
            key={index}
            className="flex flex-col gap-2 rounded-md border border-gray-200 bg-white p-2 dark:border-zinc-700 dark:bg-zinc-900"
          >
            <div className="grid grid-cols-[minmax(0,1fr)_5rem] items-end gap-2">
              <div className="min-w-0">
                <label
                  htmlFor={`modifier-ids-${index}`}
                  className="mb-1 block text-xs font-semibold text-gray-500"
                >
                  IDs
                </label>
                <input
                  id={`modifier-ids-${index}`}
                  type="text"
                  value={modifier.ids}
                  onChange={(event) =>
                    onSettingsChange({
                      sequenceModifiers: settings.sequenceModifiers.map(
                        (item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, ids: event.target.value }
                            : item
                      ),
                    })
                  }
                  placeholder="IDs or range"
                  className="w-full min-w-0 rounded border px-2 py-1.5 text-sm dark:bg-zinc-800"
                />
              </div>
              <div>
                <label
                  htmlFor={`modifier-copies-${index}`}
                  className="mb-1 block text-xs font-semibold text-gray-500"
                >
                  Copies
                </label>
                <input
                  id={`modifier-copies-${index}`}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={modifier.copies ?? ""}
                  placeholder={`Default ${settings.pcsPerCode}`}
                  onChange={(event) => {
                    const digits = event.target.value;
                    if (!/^\d*$/.test(digits)) return;
                    const value = digits.replace(/^0+(?=\d)/, "");

                    onSettingsChange({
                      sequenceModifiers: settings.sequenceModifiers.map(
                        (item, itemIndex) =>
                          itemIndex === index
                            ? {
                                ...item,
                                copies: digits ? Number(value) : undefined,
                              }
                            : item
                      ),
                    });
                  }}
                  className="w-full rounded border px-2 py-1.5 text-sm dark:bg-zinc-800"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor={`modifier-text-${index}`}
                className="mb-1 block text-xs font-semibold text-gray-500"
              >
                Extra text (optional)
              </label>
              <input
                id={`modifier-text-${index}`}
                type="text"
                value={modifier.text}
                onChange={(event) =>
                  onSettingsChange({
                    sequenceModifiers: settings.sequenceModifiers.map(
                      (item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, text: event.target.value }
                          : item
                    ),
                  })
                }
                placeholder="e.g. $12.99"
                className="w-full min-w-0 rounded border px-2 py-1.5 text-sm dark:bg-zinc-800"
              />
            </div>
            <button
              type="button"
              aria-label={`Remove sequence modifier for IDs ${modifier.ids || index + 1}`}
              onClick={() =>
                onSettingsChange({
                  sequenceModifiers: settings.sequenceModifiers.filter(
                    (_, itemIndex) => itemIndex !== index
                  ),
                })
              }
              className="self-end rounded px-2 py-1 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-zinc-800"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onSettingsChange({
              sequenceModifiers: [
                ...settings.sequenceModifiers,
                { ids: "", text: "" },
              ],
            })
          }
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold transition-colors hover:bg-gray-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          Add modifier
        </button>
      </div>
    </details>
  );
}
