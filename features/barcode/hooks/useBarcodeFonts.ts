"use client";

import { useEffect, useState } from "react";
import {
  type BarcodeSettings,
  type BarcodeTextFontFamily,
  type ImportedBarcodeFont,
} from "@/features/barcode/config";

interface StoredBarcodeFont {
  id: string;
  name: string;
  data: ArrayBuffer;
}

interface UseBarcodeFontsOptions {
  selectedFont: BarcodeTextFontFamily;
  onSettingsChange: (changes: Partial<BarcodeSettings>) => void;
}

const DATABASE_NAME = "guibar-fonts";
const DATABASE_VERSION = 1;
const FONT_STORE_NAME = "fonts";
const CUSTOM_FONT_PREFIX = "custom:";
const FONT_FAMILY_PREFIX = "GuibarImported-";
const ACCEPTED_FONT_EXTENSION = /\.(woff2?|ttf|otf)$/i;

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Unknown font error.";
}

function getFontFamilyName(id: string): string {
  return `${FONT_FAMILY_PREFIX}${id}`;
}

function getFontIdFromSelection(
  selection: BarcodeTextFontFamily
): string | undefined {
  if (!selection.startsWith(CUSTOM_FONT_PREFIX)) return undefined;
  return selection.slice(CUSTOM_FONT_PREFIX.length);
}

async function createFontId(data: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

function openFontDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(FONT_STORE_NAME)) {
        request.result.createObjectStore(FONT_STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Could not open font storage."));
    request.onblocked = () =>
      reject(new Error("Font storage is blocked by another open tab."));
  });
}

function readStoredFonts(db: IDBDatabase): Promise<StoredBarcodeFont[]> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(FONT_STORE_NAME, "readonly");
    const request = transaction
      .objectStore(FONT_STORE_NAME)
      .getAll() as IDBRequest<StoredBarcodeFont[]>;

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Could not read imported fonts."));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("Reading imported fonts failed."));
  });
}

function writeStoredFont(
  db: IDBDatabase,
  font: StoredBarcodeFont
): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(FONT_STORE_NAME, "readwrite");
    transaction.objectStore(FONT_STORE_NAME).put(font);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("Could not save the font."));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("Saving the font failed."));
  });
}

function deleteStoredFont(db: IDBDatabase, id: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(FONT_STORE_NAME, "readwrite");
    transaction.objectStore(FONT_STORE_NAME).delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("Could not remove the font."));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("Removing the font failed."));
  });
}

async function loadStoredFonts(): Promise<{
  fonts: ImportedBarcodeFont[];
  error: string;
}> {
  const db = await openFontDatabase();
  let storedFonts: StoredBarcodeFont[];
  try {
    storedFonts = await readStoredFonts(db);
  } finally {
    db.close();
  }

  const fonts: ImportedBarcodeFont[] = [];
  const failures: string[] = [];
  for (const storedFont of storedFonts) {
    try {
      if (
        typeof storedFont.id !== "string" ||
        typeof storedFont.name !== "string" ||
        !(storedFont.data instanceof ArrayBuffer)
      ) {
        throw new Error("The saved font data is invalid.");
      }

      const fontFamily = getFontFamilyName(storedFont.id);
      const fontFace = new FontFace(fontFamily, storedFont.data);
      await fontFace.load();
      document.fonts.add(fontFace);
      fonts.push({ id: storedFont.id, name: storedFont.name, fontFamily });
    } catch (error) {
      failures.push(`${storedFont.name || storedFont.id}: ${getErrorMessage(error)}`);
    }
  }

  return {
    fonts,
    error: failures.length
      ? `Could not load some saved fonts: ${failures.join("; ")}`
      : "",
  };
}

export default function useBarcodeFonts({
  selectedFont,
  onSettingsChange,
}: UseBarcodeFontsOptions) {
  const [importedFonts, setImportedFonts] = useState<ImportedBarcodeFont[]>([]);
  const [isLoadingFonts, setIsLoadingFonts] = useState(true);
  const [fontNotice, setFontNotice] = useState("");
  const [fontError, setFontError] = useState("");

  useEffect(() => {
    let isActive = true;

    void loadStoredFonts()
      .then(({ fonts, error }) => {
        if (!isActive) return;
        setImportedFonts(fonts);
        setFontError(error);
      })
      .catch((error: unknown) => {
        if (isActive) {
          setFontError(`Could not load imported fonts: ${getErrorMessage(error)}`);
        }
      })
      .finally(() => {
        if (isActive) setIsLoadingFonts(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  const importFont = async (file: File) => {
    setFontNotice("");
    setFontError("");
    if (!ACCEPTED_FONT_EXTENSION.test(file.name)) {
      setFontError("Choose a WOFF2, WOFF, TTF, or OTF font file.");
      return;
    }

    try {
      const data = await file.arrayBuffer();
      const id = await createFontId(data);
      const fontFamily = getFontFamilyName(id);
      const fontFace = new FontFace(fontFamily, data);
      await fontFace.load();

      const db = await openFontDatabase();
      try {
        await writeStoredFont(db, { id, name: file.name, data });
      } finally {
        db.close();
      }

      const existingFace = Array.from(document.fonts).find(
        (face) => face.family === fontFamily
      );
      if (existingFace) document.fonts.delete(existingFace);
      document.fonts.add(fontFace);

      setImportedFonts((fonts) =>
        [...fonts.filter((font) => font.id !== id), { id, name: file.name, fontFamily }].sort(
          (left, right) => left.name.localeCompare(right.name)
        )
      );
      onSettingsChange({ textFontFamily: `${CUSTOM_FONT_PREFIX}${id}` });
      setFontNotice(`Imported "${file.name}" for this browser.`);
    } catch (error) {
      setFontError(`Could not import "${file.name}": ${getErrorMessage(error)}`);
    }
  };

  const removeFont = async (id: string) => {
    setFontNotice("");
    setFontError("");
    try {
      const db = await openFontDatabase();
      try {
        await deleteStoredFont(db, id);
      } finally {
        db.close();
      }

      const font = importedFonts.find((item) => item.id === id);
      if (font) {
        const fontFace = Array.from(document.fonts).find(
          (face) => face.family === font.fontFamily
        );
        if (fontFace) document.fonts.delete(fontFace);
      }
      setImportedFonts((fonts) => fonts.filter((item) => item.id !== id));
      if (selectedFont === `${CUSTOM_FONT_PREFIX}${id}`) {
        onSettingsChange({ textFontFamily: "default" });
      }
      setFontNotice("Imported font removed from this browser.");
    } catch (error) {
      setFontError(`Could not remove the imported font: ${getErrorMessage(error)}`);
    }
  };

  const selectedFontId = getFontIdFromSelection(selectedFont);
  const fontSelectionMissing =
    !isLoadingFonts &&
    selectedFontId !== undefined &&
    !importedFonts.some((font) => font.id === selectedFontId);
  const fontFamilyForRendering = selectedFontId
    ? importedFonts.find((font) => font.id === selectedFontId)?.fontFamily ??
      "default"
    : selectedFont;

  return {
    importedFonts,
    isLoadingFonts,
    fontNotice,
    fontError,
    fontSelectionMissing,
    fontFamilyForRendering,
    importFont,
    removeFont,
  };
}
