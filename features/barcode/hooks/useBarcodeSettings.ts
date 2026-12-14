"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BARCODE_FORMATS,
  BARCODE_TEXT_FONTS,
  DEFAULT_BARCODE_SETTINGS,
  PAPER_SIZES,
  type BarcodeSettings,
} from "@/features/barcode/config";

const SETTINGS_STORAGE_KEY = "guibar-barcode-settings";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Unknown storage error.";
}

function isBarcodeSettings(value: unknown): value is BarcodeSettings {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const settings = value as Record<string, unknown>;
  const numericSettings = [
    "startVal",
    "endVal",
    "increment",
    "barcodeTextSize",
    "extraLabelTextSize",
    "marginCm",
    "pcsPerCode",
    "barcodeWidthCm",
    "barcodeHeightCm",
    "paddingCm",
    "barcodeGapCm",
  ] as const;

  return (
    typeof settings.prefix === "string" &&
    typeof settings.suffix === "string" &&
    numericSettings.every(
      (key) =>
        typeof settings[key] === "number" && Number.isFinite(settings[key])
    ) &&
    BARCODE_FORMATS.some((format) => format.value === settings.barcodeFormat) &&
    typeof settings.showBarcodeText === "boolean" &&
    (settings.barcodeTextPosition === "top" ||
      settings.barcodeTextPosition === "bottom") &&
    (BARCODE_TEXT_FONTS.some(
      (font) => font.value === settings.textFontFamily
    ) ||
      (typeof settings.textFontFamily === "string" &&
        /^custom:[a-f0-9]{64}$/i.test(settings.textFontFamily))) &&
    typeof settings.paperType === "string" &&
    settings.paperType in PAPER_SIZES &&
    (settings.barcodeOrder === "columns" ||
      settings.barcodeOrder === "rows") &&
    Array.isArray(settings.sequenceModifiers) &&
    settings.sequenceModifiers.every(
      (modifier) =>
        typeof modifier === "object" &&
        modifier !== null &&
        typeof modifier.ids === "string" &&
        (modifier.copies === undefined ||
          (typeof modifier.copies === "number" &&
            Number.isFinite(modifier.copies) &&
            modifier.copies >= 0)) &&
        typeof modifier.text === "string"
    )
  );
}

export default function useBarcodeSettings() {
  const [settings, setSettings] = useState<BarcodeSettings>(
    DEFAULT_BARCODE_SETTINGS
  );
  const settingsRef = useRef(settings);
  const [settingsStorageNotice, setSettingsStorageNotice] = useState(
    "Loading saved settings…"
  );

  useEffect(() => {
    let isActive = true;
    queueMicrotask(() => {
      if (!isActive) return;

      let storedSettings: string | null;
      try {
        storedSettings = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
      } catch (error) {
        setSettingsStorageNotice(
          `Could not load saved settings: ${getErrorMessage(error)}`
        );
        return;
      }

      if (storedSettings) {
        try {
          const parsed: unknown = JSON.parse(storedSettings);
          if (!isBarcodeSettings(parsed)) {
            throw new Error("Saved settings have an invalid format.");
          }
          settingsRef.current = parsed;
          setSettings(parsed);
          setSettingsStorageNotice("Settings restored from this device.");
        } catch (error) {
          setSettingsStorageNotice(
            `Could not load saved settings: ${getErrorMessage(error)}`
          );
        }
      } else {
        setSettingsStorageNotice("Changes save automatically on this device.");
      }
    });

    return () => {
      isActive = false;
    };
  }, []);

  const handleSettingsChange = (changes: Partial<BarcodeSettings>) => {
    const updatedSettings = { ...settingsRef.current, ...changes };
    settingsRef.current = updatedSettings;
    setSettings(updatedSettings);
    try {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(updatedSettings)
      );
    } catch (error) {
      setSettingsStorageNotice(
        `Could not save settings: ${getErrorMessage(error)}`
      );
      return;
    }
    setSettingsStorageNotice("Settings saved on this device.");
  };

  const { startVal, endVal, increment } = settings;
  const generatedSequence = useMemo(() => {
    if (
      !Number.isFinite(startVal) ||
      !Number.isFinite(endVal) ||
      !Number.isFinite(increment) ||
      increment <= 0 ||
      startVal > endVal
    ) {
      return [];
    }

    const sequence: string[] = [];
    for (let value = startVal; value <= endVal; value += increment) {
      sequence.push(value.toString().padStart(4, "0"));
    }
    return sequence;
  }, [startVal, endVal, increment]);

  return {
    settings,
    generatedSequence,
    handleSettingsChange,
    settingsStorageNotice,
  };
}
