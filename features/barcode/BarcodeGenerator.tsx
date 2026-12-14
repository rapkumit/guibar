"use client";

import BarcodePreview from "@/features/barcode/components/BarcodePreview";
import BarcodeSidebar from "@/features/barcode/components/BarcodeSidebar";
import useBarcodeSettings from "@/features/barcode/hooks/useBarcodeSettings";
import { createBarcodeLayout } from "@/features/barcode/lib/layout";

export default function BarcodeGenerator() {
  const { settings, generatedSequence, handleSettingsChange } =
    useBarcodeSettings();
  const layout = createBarcodeLayout(settings, generatedSequence);

  return (
    <div className="print-root flex min-h-screen flex-col bg-gray-100 font-sans text-gray-800 dark:bg-zinc-950 dark:text-gray-100 xl:h-screen xl:flex-row">
      <BarcodeSidebar
        settings={settings}
        onSettingsChange={handleSettingsChange}
      />
      <BarcodePreview settings={settings} layout={layout} />
    </div>
  );
}
