"use client";

import Image from "next/image";
import { useState } from "react";
import type { BarcodeSettings } from "@/features/barcode/config";
import type { ImportedBarcodeFont } from "@/features/barcode/config";
import BarcodePresetManager from "@/features/barcode/components/BarcodePresetManager";
import BarcodeSettingsForm from "@/features/barcode/components/BarcodeSettingsForm";

interface BarcodeSidebarProps {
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

export default function BarcodeSidebar({
  settings,
  onSettingsChange,
  importedFonts,
  isLoadingFonts,
  fontNotice,
  fontError,
  fontSelectionMissing,
  onFontImport,
  onFontRemove,
}: BarcodeSidebarProps) {
  const [settingsOpen, setSettingsOpen] = useState(true);

  return (
    <aside className="flex w-full flex-col gap-5 bg-white p-4 shadow-sm dark:bg-zinc-900 sm:p-6 xl:h-full xl:w-96 xl:shrink-0 xl:overflow-y-auto xl:border-r xl:border-gray-200 xl:dark:border-zinc-800">
      <div className="flex items-center gap-3.5">
        <Image
          src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icons/dark/square-w-text.svg`}
          alt=""
          aria-hidden="true"
          width={44}
          height={44}
          loading="eager"
          className="h-11 w-11 shrink-0 rounded-xl"
        />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">guibar</h1>
          <p className="text-sm text-gray-500 dark:text-zinc-400">
            Barcode sheets, made simple.
          </p>
        </div>
      </div>
      <button
        type="button"
        aria-expanded={settingsOpen}
        aria-controls="settings-panel"
        onClick={() => setSettingsOpen((open) => !open)}
        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm font-semibold transition-colors hover:bg-gray-100 dark:border-zinc-700 dark:bg-zinc-800/50 dark:hover:bg-zinc-800"
      >
        {settingsOpen ? "Hide settings" : "Show settings"}
      </button>

      <div
        id="settings-panel"
        className={`${settingsOpen ? "flex" : "hidden"} flex-col gap-3`}
      >
        <BarcodePresetManager
          settings={settings}
          onSettingsChange={onSettingsChange}
        />
        <BarcodeSettingsForm
          settings={settings}
          onSettingsChange={onSettingsChange}
          importedFonts={importedFonts}
          isLoadingFonts={isLoadingFonts}
          fontNotice={fontNotice}
          fontError={fontError}
          fontSelectionMissing={fontSelectionMissing}
          onFontImport={onFontImport}
          onFontRemove={onFontRemove}
        />
        <button
          type="button"
          onClick={() => window.print()}
          className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          Print sheet
        </button>
      </div>
    </aside>
  );
}
