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
  settingsStorageNotice: string;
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
  settingsStorageNotice,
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
    <aside className="flex w-full flex-col bg-white shadow-sm dark:bg-zinc-900 xl:h-dvh xl:w-[24rem] xl:shrink-0 xl:overflow-hidden xl:border-r xl:border-gray-200 xl:dark:border-zinc-800">
      <div className="flex items-center gap-3 px-4 py-4 sm:px-5 xl:px-6">
        <Image
          src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icons/dark/square-w-text.svg`}
          alt=""
          aria-hidden="true"
          width={40}
          height={40}
          loading="eager"
          className="h-10 w-10 shrink-0 rounded-xl"
        />
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight">guibar</h1>
          <p className="text-xs text-gray-500 dark:text-zinc-400">
            Barcode sheets, made simple.
          </p>
        </div>
        <button
          type="button"
          aria-expanded={settingsOpen}
          aria-controls="settings-panel"
          onClick={() => setSettingsOpen((open) => !open)}
          className="ml-auto rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 xl:hidden"
        >
          {settingsOpen ? "Hide" : "Settings"}
        </button>
      </div>

      <div
        id="settings-panel"
        className={`${settingsOpen ? "flex" : "hidden"} min-h-0 flex-1 flex-col border-t border-gray-100 dark:border-zinc-800 xl:flex`}
      >
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5 xl:px-6">
          <BarcodePresetManager
            settings={settings}
            onSettingsChange={onSettingsChange}
          />
          <p
            className="rounded-lg bg-gray-50 px-3 py-2 text-xs leading-relaxed text-gray-600 dark:bg-zinc-800 dark:text-gray-300"
            role="status"
            aria-live="polite"
          >
            {settingsStorageNotice}
          </p>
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
        </div>
        <div className="border-t border-gray-100 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:px-5 xl:px-6">
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Print sheet
          </button>
        </div>
      </div>
    </aside>
  );
}
