"use client";

import type { BarcodeSettings } from "@/features/barcode/config";
import useBarcodePresets from "@/features/barcode/hooks/useBarcodePresets";

interface BarcodePresetManagerProps {
  settings: BarcodeSettings;
  onSettingsChange: (changes: Partial<BarcodeSettings>) => void;
}

export default function BarcodePresetManager({
  settings,
  onSettingsChange,
}: BarcodePresetManagerProps) {
  const {
    presetName,
    setPresetName,
    selectedPresetName,
    setSelectedPresetName,
    presetNotice,
    setPresetNotice,
    presetStorageError,
    savedPresets,
    savePreset,
    loadPreset,
    deletePreset,
  } = useBarcodePresets({ settings, onSettingsChange });

  return (
    <details className="group rounded-xl border border-gray-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 dark:text-gray-100 dark:hover:bg-zinc-800/60">
        <span
          aria-hidden="true"
          className="inline-block w-3 shrink-0 text-center leading-none transition-transform group-open:rotate-90"
        >
          &gt;
        </span>
        <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span>Saved presets</span>
          <span className="text-xs font-normal text-gray-500 dark:text-zinc-400">
            {savedPresets.length
              ? `${savedPresets.length} saved`
              : "This device"}
          </span>
        </span>
      </summary>
      <div className="space-y-4 border-t border-gray-200 p-4 dark:border-zinc-700">
        <p className="text-xs leading-relaxed text-gray-500 dark:text-zinc-400">
          Saved in this browser on this device.
        </p>
        <div className="space-y-1.5">
          <label
            className="block text-xs font-semibold text-gray-600 dark:text-zinc-300"
            htmlFor="preset-name"
          >
            Preset name
          </label>
          <input
            id="preset-name"
            type="text"
            value={presetName}
            onChange={(event) => setPresetName(event.target.value)}
            placeholder="e.g. Small price tags"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
        <button
          type="button"
          onClick={savePreset}
          className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          Save current settings
        </button>
        <div className="space-y-2">
          <select
            aria-label="Select a saved preset"
            value={selectedPresetName}
            onChange={(event) => {
              setSelectedPresetName(event.target.value);
              setPresetName(event.target.value);
              setPresetNotice("");
            }}
            className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="">Choose a preset</option>
            {savedPresets.map((preset) => (
              <option key={preset.name} value={preset.name}>
                {preset.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={loadPreset}
            disabled={!selectedPresetName}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold transition-colors enabled:hover:bg-gray-100 disabled:opacity-50 dark:border-zinc-700 dark:enabled:hover:bg-zinc-800"
          >
            Load
          </button>
          <button
            type="button"
            onClick={deletePreset}
            disabled={!selectedPresetName}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-red-600 transition-colors enabled:hover:bg-red-50 disabled:opacity-50 dark:border-zinc-700 dark:enabled:hover:bg-zinc-800"
          >
            Delete
          </button>
          </div>
        </div>
        {(presetNotice || presetStorageError) && (
          <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300" role="status">
            {presetNotice || presetStorageError}
          </p>
        )}
      </div>
    </details>
  );
}
