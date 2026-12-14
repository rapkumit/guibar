"use client";

import type {
  ChangeEvent,
  FormEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import { useRef, useState } from "react";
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
  const [presetMode, setPresetMode] = useState<"new" | "rename" | null>(null);
  const renameTimer = useRef<number | null>(null);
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
    renamePreset,
    loadPreset,
    deletePreset,
    exportPresets,
    importPresets,
  } = useBarcodePresets({ settings, onSettingsChange });

  const handleSaveSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (savePreset()) setPresetMode(null);
  };

  const handleRenameSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (renamePreset(presetName)) setPresetMode(null);
  };

  const startRename = () => {
    if (!selectedPresetName) return;
    setPresetName(selectedPresetName);
    setPresetMode("rename");
    setPresetNotice("");
  };

  const clearRenameTimer = () => {
    if (renameTimer.current !== null) {
      window.clearTimeout(renameTimer.current);
      renameTimer.current = null;
    }
  };

  const handlePresetPointerDown = (
    event: ReactPointerEvent<HTMLSelectElement>
  ) => {
    if (event.pointerType !== "touch" || !selectedPresetName) return;
    clearRenameTimer();
    renameTimer.current = window.setTimeout(() => {
      renameTimer.current = null;
      startRename();
    }, 550);
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      importPresets(await file.text());
    } catch (error) {
      setPresetNotice(
        `Could not read preset file: ${
          error instanceof Error ? error.message : "Unknown file error."
        }`
      );
    }
  };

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
          <span>Presets</span>
          <span className="text-xs font-normal text-gray-500 dark:text-zinc-400">
            {savedPresets.length
              ? `${savedPresets.length} saved`
              : "This device"}
          </span>
        </span>
      </summary>
      <div className="space-y-3 border-t border-gray-200 p-4 dark:border-zinc-700">
        <div className="flex items-start gap-2">
          {presetMode === "rename" ? (
            <form className="min-w-0 flex-1 space-y-2" onSubmit={handleRenameSubmit}>
              <input
                id="preset-rename"
                type="text"
                value={presetName}
                onChange={(event) => setPresetName(event.target.value)}
                aria-label="Rename selected preset"
                autoFocus
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    setPresetName(selectedPresetName);
                    setPresetMode(null);
                  }
                }}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
              />
              <p className="text-xs text-gray-500 dark:text-zinc-400">
                Press Enter to save or Escape to cancel.
              </p>
            </form>
          ) : (
            <select
              aria-label="Select a saved preset"
              title="Right-click or press and hold to rename the selected preset"
              value={selectedPresetName}
              onChange={(event) => {
                const name = event.target.value;
                setSelectedPresetName(name);
                setPresetName(name);
                setPresetNotice("");
                if (name) loadPreset(name);
              }}
              onContextMenu={(event) => {
                event.preventDefault();
                clearRenameTimer();
                startRename();
              }}
              onPointerDown={handlePresetPointerDown}
              onPointerUp={clearRenameTimer}
              onPointerLeave={clearRenameTimer}
              onPointerCancel={clearRenameTimer}
              className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="">Choose a preset</option>
              {savedPresets.map((preset) => (
                <option key={preset.name} value={preset.name}>
                  {preset.name}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            aria-label={`Delete preset${selectedPresetName ? ` ${selectedPresetName}` : ""}`}
            title="Delete selected preset"
            disabled={!selectedPresetName}
            onClick={() => {
              if (
                window.confirm(
                  `Delete preset "${selectedPresetName}"? This cannot be undone.`
                )
              ) {
                deletePreset();
                setPresetMode(null);
              }
            }}
            className="h-10 w-10 shrink-0 rounded-lg border border-gray-300 text-lg font-semibold leading-none text-gray-600 transition-colors enabled:hover:border-red-300 enabled:hover:bg-red-50 enabled:hover:text-red-700 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:enabled:hover:border-red-900 dark:enabled:hover:bg-red-950/40 dark:enabled:hover:text-red-300"
          >
            X
          </button>
        </div>
        {presetMode === "new" ? (
          <form className="space-y-2" onSubmit={handleSaveSubmit}>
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
              autoFocus
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Save preset
              </button>
              <button
                type="button"
                onClick={() => setPresetMode(null)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 dark:border-zinc-700 dark:text-gray-200 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              setPresetName("");
              setPresetMode("new");
              setPresetNotice("");
            }}
            className="w-full rounded-lg border border-dashed border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 dark:border-zinc-700 dark:text-gray-200 dark:hover:bg-zinc-800"
          >
            Save current as new preset
          </button>
        )}
        <div className="grid grid-cols-2 gap-2">
          <label
            htmlFor="preset-import"
            className="cursor-pointer rounded-lg border border-gray-300 px-3 py-2 text-center text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 dark:border-zinc-700 dark:text-gray-200 dark:hover:bg-zinc-800"
          >
            Import JSON
            <input
              id="preset-import"
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={exportPresets}
            disabled={savedPresets.length === 0}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 transition-colors enabled:hover:bg-gray-100 disabled:opacity-50 dark:border-zinc-700 dark:text-gray-200 dark:enabled:hover:bg-zinc-800"
          >
            Export JSON
          </button>
        </div>
        {(presetNotice || presetStorageError) && (
          <p
            className="rounded-lg bg-gray-50 px-3 py-2 text-xs leading-relaxed text-gray-600 dark:bg-zinc-800 dark:text-gray-300"
            role="status"
            aria-live="polite"
          >
            {presetNotice || presetStorageError}
          </p>
        )}
      </div>
    </details>
  );
}
