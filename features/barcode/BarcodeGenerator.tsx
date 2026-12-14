"use client";

import BarcodePreview from "@/features/barcode/components/BarcodePreview";
import BarcodeSidebar from "@/features/barcode/components/BarcodeSidebar";
import useBarcodeFonts from "@/features/barcode/hooks/useBarcodeFonts";
import useBarcodeSettings from "@/features/barcode/hooks/useBarcodeSettings";
import { createBarcodeLayout } from "@/features/barcode/lib/layout";

export default function BarcodeGenerator() {
  const {
    settings,
    generatedSequence,
    handleSettingsChange,
    settingsStorageNotice,
  } = useBarcodeSettings();
  const fontSettings = useBarcodeFonts({
    selectedFont: settings.textFontFamily,
    onSettingsChange: handleSettingsChange,
  });
  const layout = createBarcodeLayout(settings, generatedSequence);

  return (
    <div className="print-root flex min-h-dvh flex-col bg-gray-100 font-sans text-gray-800 dark:bg-zinc-950 dark:text-gray-100 xl:h-dvh xl:flex-row">
      <BarcodeSidebar
        settings={settings}
        onSettingsChange={handleSettingsChange}
        settingsStorageNotice={settingsStorageNotice}
        importedFonts={fontSettings.importedFonts}
        isLoadingFonts={fontSettings.isLoadingFonts}
        fontNotice={fontSettings.fontNotice}
        fontError={fontSettings.fontError}
        fontSelectionMissing={fontSettings.fontSelectionMissing}
        onFontImport={fontSettings.importFont}
        onFontRemove={fontSettings.removeFont}
      />
      <BarcodePreview
        settings={settings}
        layout={layout}
        fontFamilyForRendering={fontSettings.fontFamilyForRendering}
      />
    </div>
  );
}
