"use client";

import Image from "next/image";
import {
  type ChangeEvent,
  useState,
  useSyncExternalStore,
} from "react";
import { PAPER_SIZES, type BarcodeSettings } from "../barcode/config";

interface SavedPreset extends Omit<BarcodeSettings, "sequenceModifiers"> {
  name: string;
  sequenceModifiers?: BarcodeSettings["sequenceModifiers"];
  extraLabels?: { ids: string; text: string }[];
}

interface SidebarProps {
  settings: BarcodeSettings;
  onSettingsChange: (settings: Partial<BarcodeSettings>) => void;
}

const PRESETS_STORAGE_KEY = "guibar-barcode-presets";
const PRESETS_CHANGE_EVENT = "guibar-presets-change";
const PRESETS_STORAGE_ERROR = "!storage-error:";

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

function subscribeToPresets(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(PRESETS_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PRESETS_CHANGE_EVENT, onChange);
  };
}

function getPresetsSnapshot() {
  try {
    return window.localStorage.getItem(PRESETS_STORAGE_KEY) ?? "[]";
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown storage error.";
    return `${PRESETS_STORAGE_ERROR}${message}`;
  }
}

function getServerPresetsSnapshot() {
  return "[]";
}

function storePresets(presets: SavedPreset[]) {
  window.localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
  window.dispatchEvent(new Event(PRESETS_CHANGE_EVENT));
}

function isSavedPreset(value: unknown): value is SavedPreset {
  if (typeof value !== "object" || value === null) return false;

  const preset = value as Record<string, unknown>;
  const numericSettings = [
    "startVal",
    "endVal",
    "increment",
    "marginCm",
    "pcsPerCode",
    "barcodeWidthCm",
    "barcodeHeightCm",
    "paddingCm",
    "barcodeGapCm",
  ] as const;

  return (
    typeof preset.name === "string" &&
    typeof preset.prefix === "string" &&
    typeof preset.suffix === "string" &&
    typeof preset.paperType === "string" &&
    preset.paperType in PAPER_SIZES &&
    numericSettings.every(
      (key) => typeof preset[key] === "number" && Number.isFinite(preset[key])
    ) &&
    (Array.isArray(preset.sequenceModifiers)
      ? preset.sequenceModifiers.every(
          (modifier) =>
            typeof modifier === "object" &&
            modifier !== null &&
            typeof modifier.ids === "string" &&
            (modifier.copies === undefined ||
              (typeof modifier.copies === "number" &&
                Number.isFinite(modifier.copies))) &&
            typeof modifier.text === "string"
        )
      : Array.isArray(preset.extraLabels) &&
        preset.extraLabels.every(
          (label) =>
            typeof label === "object" &&
            label !== null &&
            typeof label.ids === "string" &&
            typeof label.text === "string"
        ))
  );
}

export default function Sidebar({
  settings,
  onSettingsChange,
}: SidebarProps) {
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [presetName, setPresetName] = useState("");
  const [selectedPresetName, setSelectedPresetName] = useState("");
  const [presetNotice, setPresetNotice] = useState("");
  const presetsSnapshot = useSyncExternalStore(
    subscribeToPresets,
    getPresetsSnapshot,
    getServerPresetsSnapshot
  );

  let savedPresets: SavedPreset[] = [];
  let presetStorageError = "";
  if (presetsSnapshot.startsWith(PRESETS_STORAGE_ERROR)) {
    presetStorageError = `Could not load saved presets: ${presetsSnapshot.slice(
      PRESETS_STORAGE_ERROR.length
    )}`;
  } else {
    try {
      const parsed: unknown = JSON.parse(presetsSnapshot);
      if (!Array.isArray(parsed) || !parsed.every(isSavedPreset)) {
        throw new Error("Saved presets have an invalid format.");
      }
      savedPresets = parsed;
    } catch (error) {
      presetStorageError = `Could not load saved presets: ${
        error instanceof Error ? error.message : "Unknown storage error."
      }`;
    }
  }

  const updateSettings = (changes: Partial<BarcodeSettings>) => {
    onSettingsChange(changes);
  };

  const savePreset = () => {
    if (presetStorageError) {
      setPresetNotice(presetStorageError);
      return;
    }
    const name = presetName.trim();
    if (!name) {
      setPresetNotice("Enter a name for this preset.");
      return;
    }

    const updatedPresets = [
      ...savedPresets.filter((preset) => preset.name !== name),
      { name, ...settings },
    ];

    try {
      storePresets(updatedPresets);
      setSelectedPresetName(name);
      setPresetName(name);
      setPresetNotice(`Preset "${name}" saved on this device.`);
    } catch (error) {
      setPresetNotice(
        `Could not save preset: ${
          error instanceof Error ? error.message : "Unknown storage error."
        }`
      );
    }
  };

  const loadPreset = () => {
    const preset = savedPresets.find(
      (savedPreset) => savedPreset.name === selectedPresetName
    );
    if (!preset) {
      setPresetNotice("Select a saved preset to load.");
      return;
    }

    const { name, extraLabels, ...presetSettings } = preset;
    onSettingsChange({
      ...presetSettings,
      sequenceModifiers:
        preset.sequenceModifiers ??
        extraLabels?.map((label) => ({ ...label })) ??
        [],
    });
    setPresetName(name);
    setPresetNotice(`Preset "${name}" loaded.`);
  };

  const deletePreset = () => {
    if (presetStorageError) {
      setPresetNotice(presetStorageError);
      return;
    }
    const updatedPresets = savedPresets.filter(
      (preset) => preset.name !== selectedPresetName
    );
    if (updatedPresets.length === savedPresets.length) {
      setPresetNotice("Select a saved preset to delete.");
      return;
    }

    try {
      storePresets(updatedPresets);
      setSelectedPresetName("");
      setPresetName("");
      setPresetNotice("Preset deleted from this device.");
    } catch (error) {
      setPresetNotice(
        `Could not delete preset: ${
          error instanceof Error ? error.message : "Unknown storage error."
        }`
      );
    }
  };

  return (
    <aside className="flex w-full flex-col gap-4 bg-white p-4 shadow-sm dark:bg-zinc-900 sm:p-5 xl:h-full xl:w-80 xl:shrink-0 xl:overflow-y-auto xl:border-r xl:border-gray-300 xl:dark:border-zinc-800">
      <div className="flex items-center gap-3">
        <Image
          src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icons/dark/square-w-text.svg`}
          alt=""
          aria-hidden="true"
          width={40}
          height={40}
          loading="eager"
          className="h-10 w-10 shrink-0 rounded-lg"
        />
        <div>
          <h1 className="text-xl font-bold tracking-tight">guibar</h1>
          <p className="text-sm text-gray-500">Barcode sheets, made simple.</p>
        </div>
      </div>
      <button
        type="button"
        aria-expanded={settingsOpen}
        aria-controls="settings-panel"
        onClick={() => setSettingsOpen((open) => !open)}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-left text-sm font-semibold transition-colors hover:bg-gray-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
      >
        {settingsOpen ? "Hide settings" : "Show settings"}
      </button>

      <div
        id="settings-panel"
        className={`${settingsOpen ? "flex" : "hidden"} flex-col gap-4`}
      >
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
                updateSettings({ paperType: event.target.value as keyof typeof PAPER_SIZES })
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

        <details className="rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-zinc-700 dark:bg-zinc-800/50">
          <summary className="cursor-pointer text-base font-bold">
            <span className="flex items-center justify-between">
              <span>Sequence modifier</span>
              <span className="text-xs font-normal text-gray-500">
                {settings.sequenceModifiers.length
                  ? `${settings.sequenceModifiers.length} ${
                      settings.sequenceModifiers.length === 1 ? "rule" : "rules"
                    }`
                  : "Optional"}
              </span>
            </span>
          </summary>
          <div className="mt-3 space-y-3">
            <p className="text-xs text-gray-500">
              IDs/ranges apply only to the generated sequence. Later matching rules override earlier copy counts. Blank copies uses the default per ID; 0 omits the ID.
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
                        updateSettings({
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

                        updateSettings({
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
                      updateSettings({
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
                    updateSettings({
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
                updateSettings({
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

        <button
          onClick={() => window.print()}
          className="w-full rounded-md bg-blue-600 py-2.5 font-semibold text-white transition-colors hover:bg-blue-700"
        >
          Print sheet
        </button>
      </div>
    </aside>
  );
}
