"use client";

import { useState, useSyncExternalStore } from "react";
import {
  DEFAULT_BARCODE_SETTINGS,
  BARCODE_FORMATS,
  BARCODE_TEXT_FONTS,
  PAPER_SIZES,
  type BarcodeOrder,
  type BarcodeFormat,
  type BarcodeSettings,
  type BarcodeTextFontFamily,
  type BarcodeTextPosition,
} from "@/features/barcode/config";

export interface SavedPreset
  extends Omit<
    BarcodeSettings,
    | "barcodeOrder"
    | "sequenceModifiers"
    | "barcodeFormat"
    | "showBarcodeText"
    | "barcodeTextPosition"
    | "barcodeTextSize"
    | "textFontFamily"
    | "extraLabelTextSize"
  > {
  name: string;
  barcodeOrder?: BarcodeOrder;
  sequenceModifiers?: BarcodeSettings["sequenceModifiers"];
  barcodeFormat?: BarcodeFormat;
  showBarcodeText?: boolean;
  barcodeTextPosition?: BarcodeTextPosition;
  barcodeTextSize?: number;
  textFontFamily?: BarcodeTextFontFamily;
  extraLabelTextSize?: number;
  extraLabels?: { ids: string; text: string }[];
}

interface UseBarcodePresetsOptions {
  settings: BarcodeSettings;
  onSettingsChange: (changes: Partial<BarcodeSettings>) => void;
}

const PRESETS_STORAGE_KEY = "guibar-barcode-presets";
const PRESETS_CHANGE_EVENT = "guibar-presets-change";
const PRESETS_STORAGE_ERROR = "!storage-error:";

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
    preset.name.trim().length > 0 &&
    typeof preset.prefix === "string" &&
    typeof preset.suffix === "string" &&
    typeof preset.paperType === "string" &&
    preset.paperType in PAPER_SIZES &&
    (preset.barcodeOrder === undefined ||
      preset.barcodeOrder === "columns" ||
      preset.barcodeOrder === "rows") &&
    (preset.barcodeFormat === undefined ||
      BARCODE_FORMATS.some((format) => format.value === preset.barcodeFormat)) &&
    (preset.showBarcodeText === undefined ||
      typeof preset.showBarcodeText === "boolean") &&
    (preset.barcodeTextPosition === undefined ||
      preset.barcodeTextPosition === "top" ||
      preset.barcodeTextPosition === "bottom") &&
    (preset.barcodeTextSize === undefined ||
      (typeof preset.barcodeTextSize === "number" &&
        Number.isFinite(preset.barcodeTextSize) &&
        preset.barcodeTextSize >= 6 &&
        preset.barcodeTextSize <= 36)) &&
    (preset.textFontFamily === undefined ||
      BARCODE_TEXT_FONTS.some((font) => font.value === preset.textFontFamily) ||
      (typeof preset.textFontFamily === "string" &&
        /^custom:[a-f0-9]{64}$/i.test(preset.textFontFamily))) &&
    (preset.extraLabelTextSize === undefined ||
      (typeof preset.extraLabelTextSize === "number" &&
        Number.isFinite(preset.extraLabelTextSize) &&
        preset.extraLabelTextSize >= 6 &&
        preset.extraLabelTextSize <= 36)) &&
    numericSettings.every(
      (key) => typeof preset[key] === "number" && Number.isFinite(preset[key])
    ) &&
    (preset.sequenceModifiers === undefined ||
      (Array.isArray(preset.sequenceModifiers) &&
        preset.sequenceModifiers.every(
          (modifier) =>
            typeof modifier === "object" &&
            modifier !== null &&
            typeof modifier.ids === "string" &&
            (modifier.copies === undefined ||
              (typeof modifier.copies === "number" &&
                Number.isFinite(modifier.copies) &&
                modifier.copies >= 0)) &&
            typeof modifier.text === "string"
        ))) &&
    (preset.extraLabels === undefined ||
      (Array.isArray(preset.extraLabels) &&
        preset.extraLabels.every(
          (label) =>
            typeof label === "object" &&
            label !== null &&
            typeof label.ids === "string" &&
            typeof label.text === "string"
        )))
  );
}

export default function useBarcodePresets({
  settings,
  onSettingsChange,
}: UseBarcodePresetsOptions) {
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

  const savePreset = () => {
    if (presetStorageError) {
      setPresetNotice(presetStorageError);
      return false;
    }
    const name = presetName.trim();
    if (!name) {
      setPresetNotice("Enter a name for this preset.");
      return false;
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
      return true;
    } catch (error) {
      setPresetNotice(
        `Could not save preset: ${
          error instanceof Error ? error.message : "Unknown storage error."
        }`
      );
      return false;
    }
  };

  const renamePreset = (newName: string) => {
    if (presetStorageError) {
      setPresetNotice(presetStorageError);
      return false;
    }
    const name = newName.trim();
    if (!name) {
      setPresetNotice("Enter a name for this preset.");
      return false;
    }
    const selectedPreset = savedPresets.find(
      (preset) => preset.name === selectedPresetName
    );
    if (!selectedPreset) {
      setPresetNotice("Select a saved preset to rename.");
      return false;
    }
    if (
      name !== selectedPresetName &&
      savedPresets.some((preset) => preset.name === name)
    ) {
      setPresetNotice(`A preset named "${name}" already exists.`);
      return false;
    }

    try {
      storePresets(
        savedPresets.map((preset) =>
          preset.name === selectedPresetName ? { ...preset, name } : preset
        )
      );
      setSelectedPresetName(name);
      setPresetName(name);
      setPresetNotice(`Preset renamed to "${name}".`);
      return true;
    } catch (error) {
      setPresetNotice(
        `Could not rename preset: ${
          error instanceof Error ? error.message : "Unknown storage error."
        }`
      );
      return false;
    }
  };

  const loadPreset = (presetNameToLoad = selectedPresetName) => {
    const preset = savedPresets.find(
      (savedPreset) => savedPreset.name === presetNameToLoad
    );
    if (!preset) {
      setPresetNotice("Select a saved preset to load.");
      return;
    }

    const { name, extraLabels, ...presetSettings } = preset;
    onSettingsChange({
      ...presetSettings,
      barcodeOrder:
        preset.barcodeOrder ?? DEFAULT_BARCODE_SETTINGS.barcodeOrder,
      barcodeFormat:
        preset.barcodeFormat ?? DEFAULT_BARCODE_SETTINGS.barcodeFormat,
      showBarcodeText:
        preset.showBarcodeText ?? DEFAULT_BARCODE_SETTINGS.showBarcodeText,
      barcodeTextPosition:
        preset.barcodeTextPosition ??
        DEFAULT_BARCODE_SETTINGS.barcodeTextPosition,
      barcodeTextSize:
        preset.barcodeTextSize ?? DEFAULT_BARCODE_SETTINGS.barcodeTextSize,
      textFontFamily:
        preset.textFontFamily ?? DEFAULT_BARCODE_SETTINGS.textFontFamily,
      extraLabelTextSize:
        preset.extraLabelTextSize ??
        DEFAULT_BARCODE_SETTINGS.extraLabelTextSize,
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

  const exportPresets = () => {
    if (savedPresets.length === 0) {
      setPresetNotice("No saved presets to export.");
      return;
    }

    try {
      const blob = new Blob([JSON.stringify(savedPresets, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "guibar-presets.json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setPresetNotice(
        `Exported ${savedPresets.length} ${
          savedPresets.length === 1 ? "preset" : "presets"
        }.`
      );
    } catch (error) {
      setPresetNotice(
        `Could not export presets: ${
          error instanceof Error ? error.message : "Unknown export error."
        }`
      );
    }
  };

  const importPresets = (json: string) => {
    if (presetStorageError) {
      setPresetNotice(presetStorageError);
      return;
    }

    try {
      const parsed: unknown = JSON.parse(json);
      if (
        !Array.isArray(parsed) ||
        parsed.length === 0 ||
        !parsed.every(isSavedPreset)
      ) {
        throw new Error(
          "The file is not a valid guibar presets export."
        );
      }

      const presetsByName = new Map(
        savedPresets.map((preset) => [preset.name, preset])
      );
      parsed.forEach((preset) => {
        presetsByName.set(preset.name, preset);
      });
      const updatedPresets = Array.from(presetsByName.values());

      storePresets(updatedPresets);
      setSelectedPresetName(parsed[0]?.name ?? "");
      setPresetName(parsed[0]?.name ?? "");
      setPresetNotice(
        `Imported ${parsed.length} ${
          parsed.length === 1 ? "preset" : "presets"
        }.`
      );
    } catch (error) {
      setPresetNotice(
        `Could not import presets: ${
          error instanceof Error ? error.message : "Unknown import error."
        }`
      );
    }
  };

  return {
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
  };
}
