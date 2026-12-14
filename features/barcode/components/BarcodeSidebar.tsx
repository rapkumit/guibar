"use client";

import Image from "next/image";
import { useState } from "react";
import type { BarcodeSettings } from "@/features/barcode/config";
import BarcodePresetManager from "@/features/barcode/components/BarcodePresetManager";
import BarcodeSettingsForm from "@/features/barcode/components/BarcodeSettingsForm";

interface BarcodeSidebarProps {
  settings: BarcodeSettings;
  onSettingsChange: (changes: Partial<BarcodeSettings>) => void;
}

export default function BarcodeSidebar({
  settings,
  onSettingsChange,
}: BarcodeSidebarProps) {
  const [settingsOpen, setSettingsOpen] = useState(true);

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
        <BarcodePresetManager
          settings={settings}
          onSettingsChange={onSettingsChange}
        />
        <BarcodeSettingsForm
          settings={settings}
          onSettingsChange={onSettingsChange}
        />
        <button
          type="button"
          onClick={() => window.print()}
          className="w-full rounded-md bg-blue-600 py-2.5 font-semibold text-white transition-colors hover:bg-blue-700"
        >
          Print sheet
        </button>
      </div>
    </aside>
  );
}
