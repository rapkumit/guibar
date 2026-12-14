"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_BARCODE_SETTINGS,
  type BarcodeSettings,
} from "@/features/barcode/config";

export default function useBarcodeSettings() {
  const [settings, setSettings] = useState<BarcodeSettings>(
    DEFAULT_BARCODE_SETTINGS
  );
  const handleSettingsChange = (changes: Partial<BarcodeSettings>) => {
    setSettings((current) => ({ ...current, ...changes }));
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
  };
}
