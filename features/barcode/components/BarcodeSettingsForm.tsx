"use client";

import type { ChangeEvent } from "react";
import {
  BARCODE_FORMATS,
  BARCODE_TEXT_FONTS,
  PAPER_SIZES,
  type ImportedBarcodeFont,
  type BarcodeSettings,
} from "@/features/barcode/config";
import SequenceModifierEditor from "@/features/barcode/components/SequenceModifierEditor";

export interface BarcodeSettingsFormProps {
  settings: BarcodeSettings;
  onSettingsChange: (changes: Partial<BarcodeSettings>) => void;
  importedFonts: ImportedBarcodeFont[];
  isLoadingFonts: boolean;
  fontNotice: string;
  fontError: string;
  fontSelectionMissing: boolean;
  onFontImport: (file: File) => Promise<void>;
  onFontRemove: (id: string) => Promise<void>;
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
  importedFonts,
  isLoadingFonts,
  fontNotice,
  fontError,
  fontSelectionMissing,
  onFontImport,
  onFontRemove,
}: BarcodeSettingsFormProps) {
  const updateSettings = (changes: Partial<BarcodeSettings>) => {
    onSettingsChange(changes);
  };

  return (
    <div className="flex flex-col gap-3">
      <details
        open
        className="group/sequence rounded-xl border border-gray-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
      >
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 dark:text-gray-100 dark:hover:bg-zinc-800/60">
          <span
            aria-hidden="true"
            className="inline-block w-3 shrink-0 text-center leading-none transition-transform group-open/sequence:rotate-90"
          >
            &gt;
          </span>
          <span>Sequence</span>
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
          <SequenceModifierEditor
            settings={settings}
            onSettingsChange={onSettingsChange}
          />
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
          <span>Barcode</span>
        </summary>
        <div className="space-y-3 border-t border-gray-200 p-3 dark:border-zinc-700">
          <div className="space-y-1">
            <label
              htmlFor="barcode-format"
              className="block text-xs font-semibold text-gray-600 dark:text-zinc-300"
            >
              Barcode standard
            </label>
            <select
              id="barcode-format"
              value={settings.barcodeFormat}
              onChange={(event) =>
                updateSettings({
                  barcodeFormat: event.target.value as BarcodeSettings["barcodeFormat"],
                })
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-sans text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
            >
              {BARCODE_FORMATS.map((format) => (
                <option key={format.value} value={format.value}>
                  {format.label}
                </option>
              ))}
            </select>
            <p className="text-xs leading-relaxed text-gray-500 dark:text-zinc-400">
              ITF encodes digits only; other standards encode the full generated ID.
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={settings.showBarcodeText}
              onChange={(event) =>
                updateSettings({ showBarcodeText: event.target.checked })
              }
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            Show readable barcode text
          </label>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label
                htmlFor="barcode-text-position"
                className="block text-xs font-semibold text-gray-600 dark:text-zinc-300"
              >
                Text position
              </label>
              <select
                id="barcode-text-position"
                value={settings.barcodeTextPosition}
                onChange={(event) =>
                  updateSettings({
                    barcodeTextPosition:
                      event.target.value as BarcodeSettings["barcodeTextPosition"],
                  })
                }
                disabled={!settings.showBarcodeText}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-sans text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800"
              >
                <option value="bottom">Below barcode</option>
                <option value="top">Above barcode</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="barcode-text-size"
                className="block text-xs font-semibold text-gray-600 dark:text-zinc-300"
              >
                Text size (px)
              </label>
              <input
                id="barcode-text-size"
                type="number"
                min="6"
                max="36"
                value={settings.barcodeTextSize}
                onChange={(event) =>
                  updateSettings({
                    barcodeTextSize: Math.min(
                      36,
                      Math.max(6, getNormalizedNumber(event))
                    ),
                  })
                }
                disabled={!settings.showBarcodeText}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label
                htmlFor="barcode-text-font"
                className="block text-xs font-semibold text-gray-600 dark:text-zinc-300"
              >
                Text font
              </label>
              <select
                id="barcode-text-font"
                value={settings.textFontFamily}
                onChange={(event) =>
                  updateSettings({
                    textFontFamily:
                      event.target.value as BarcodeSettings["textFontFamily"],
                  })
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-sans text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              >
                {BARCODE_TEXT_FONTS.map((font) => (
                  <option key={font.value} value={font.value}>
                    {font.label}
                  </option>
                ))}
                {importedFonts.length > 0 && (
                  <optgroup label="Imported fonts">
                    {importedFonts.map((font) => (
                      <option
                        key={font.id}
                        value={`custom:${font.id}`}
                      >
                        {font.name}
                      </option>
                    ))}
                  </optgroup>
                )}
                {fontSelectionMissing && (
                  <option value={settings.textFontFamily}>
                    Missing imported font
                  </option>
                )}
              </select>
            </div>
            <div className="space-y-1">
              <label
                htmlFor="extra-text-size"
                className="block text-xs font-semibold text-gray-600 dark:text-zinc-300"
              >
                Extra text size (px)
              </label>
              <input
                id="extra-text-size"
                type="number"
                min="6"
                max="36"
                value={settings.extraLabelTextSize}
                onChange={(event) =>
                  updateSettings({
                    extraLabelTextSize: Math.min(
                      36,
                      Math.max(6, getNormalizedNumber(event))
                    ),
                  })
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="font-file"
              className="block text-xs font-semibold text-gray-600 dark:text-zinc-300"
            >
              Import a font file
            </label>
            <input
              id="font-file"
              type="file"
              accept=".woff2,.woff,.ttf,.otf"
              disabled={isLoadingFonts}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) void onFontImport(file);
              }}
              className="w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:font-semibold dark:text-zinc-300 dark:file:bg-zinc-800"
            />
            <p className="text-xs leading-relaxed text-gray-500 dark:text-zinc-400">
              WOFF2, WOFF, TTF, and OTF files are saved in this browser only.
            </p>
            {isLoadingFonts && (
              <p className="text-xs text-gray-500" role="status">
                Loading imported fonts...
              </p>
            )}
            {fontSelectionMissing && (
              <p className="text-xs text-amber-700" role="status">
                This preset references a font not imported in this browser.
                Re-import that file or choose another font.
              </p>
            )}
            {fontNotice && (
              <p className="text-xs text-green-700" role="status">
                {fontNotice}
              </p>
            )}
            {fontError && (
              <p className="text-xs text-red-600" role="alert">
                {fontError}
              </p>
            )}
            {importedFonts.length > 0 && (
              <ul className="space-y-1">
                {importedFonts.map((font) => (
                  <li
                    key={font.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="min-w-0 truncate" title={font.name}>
                      {font.name}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove imported font ${font.name}`}
                      onClick={() => void onFontRemove(font.id)}
                      className="shrink-0 rounded px-2 py-1 text-red-600 hover:bg-red-50 dark:hover:bg-zinc-800"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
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
          <span>Sheet</span>
        </summary>
        <div className="space-y-3 border-t border-gray-200 p-3 dark:border-zinc-700">
          <details className="group/sheet-paper rounded-xl border border-gray-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 dark:text-gray-100 dark:hover:bg-zinc-800/60">
              <span
                aria-hidden="true"
                className="inline-block w-3 shrink-0 text-center leading-none transition-transform group-open/sheet-paper:rotate-90"
              >
                &gt;
              </span>
              <span>Paper &amp; margins</span>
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

          <details className="group/sheet-tag rounded-xl border border-gray-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 dark:text-gray-100 dark:hover:bg-zinc-800/60">
              <span
                aria-hidden="true"
                className="inline-block w-3 shrink-0 text-center leading-none transition-transform group-open/sheet-tag:rotate-90"
              >
                &gt;
              </span>
              <span>Tag layout</span>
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
        </div>
      </details>
    </div>
  );
}
