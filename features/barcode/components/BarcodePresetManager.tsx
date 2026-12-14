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
    <section className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-zinc-700 dark:bg-zinc-800/50">
      <div>
        <h2 className="text-base font-bold">Local presets</h2>
        <p className="text-xs text-gray-500">
          Saved in this browser on this device.
        </p>
      </div>
      <div>
        <label
          className="mb-1 block text-xs font-semibold text-gray-500"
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
          className="w-full rounded border px-2 py-1.5 text-sm dark:bg-zinc-800"
        />
      </div>
      <button
        type="button"
        onClick={savePreset}
        className="w-full rounded-md bg-blue-600 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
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
          className="w-full min-w-0 rounded border px-2 py-1.5 text-sm dark:bg-zinc-800"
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
            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm font-semibold enabled:hover:bg-gray-100 disabled:opacity-50 dark:border-zinc-700 dark:enabled:hover:bg-zinc-700"
          >
            Load
          </button>
          <button
            type="button"
            onClick={deletePreset}
            disabled={!selectedPresetName}
            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm font-semibold text-red-600 enabled:hover:bg-red-50 disabled:opacity-50 dark:border-zinc-700 dark:enabled:hover:bg-zinc-700"
          >
            Delete
          </button>
        </div>
      </div>
      {(presetNotice || presetStorageError) && (
        <p className="text-xs text-gray-600 dark:text-gray-300" role="status">
          {presetNotice || presetStorageError}
        </p>
      )}
    </section>
  );
}
