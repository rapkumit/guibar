"use client";

import { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";
import type {
  BarcodeFormat,
  BarcodeTextPosition,
} from "@/features/barcode/config";

interface BarcodeTagProps {
  value: string;
  displayValue?: string;
  barcodeFormat: BarcodeFormat;
  showBarcodeText: boolean;
  barcodeTextPosition: BarcodeTextPosition;
  barcodeTextSize: number;
  fontFamilyForRendering: string;
  extraLabelTextSize: number;
  widthPx: number;
  heightPx: number;
  paddingCm?: number;
  extraLabelText?: string;
}

export default function BarcodeTag({
  value,
  displayValue,
  barcodeFormat,
  showBarcodeText,
  barcodeTextPosition,
  barcodeTextSize,
  fontFamilyForRendering,
  extraLabelTextSize,
  widthPx,
  heightPx,
  paddingCm = 0.1,
  extraLabelText = "",
}: BarcodeTagProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const errorRef = useRef<HTMLSpanElement | null>(null);

  const cleanValue = value.replace(/\D/g, "");
  const paddedValue =
    cleanValue.length % 2 !== 0 ? "0" + cleanValue : cleanValue;
  const fullValue = displayValue ?? value;
  const barcodeValue = barcodeFormat === "ITF" ? paddedValue : fullValue;
  const isValid = barcodeValue.length > 0;

  const paddingPx = Math.round(paddingCm * 37.795);
  const safeTextSize = Math.max(6, Math.min(36, barcodeTextSize));

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    svg.innerHTML = "";
    if (errorRef.current) {
      errorRef.current.hidden = true;
      errorRef.current.textContent = "";
      errorRef.current.title = "";
    }

    if (!isValid) return;

    try {
      JsBarcode(svg, barcodeValue, {
        format: barcodeFormat,
        text: displayValue || barcodeValue,
        displayValue: showBarcodeText,
        width: 2,
        height: Math.max(
          15,
          heightPx -
            paddingPx * 2 -
            (showBarcodeText ? safeTextSize + 10 : 0) -
            (extraLabelText ? extraLabelTextSize + 4 : 0)
        ),
        margin: 2,
        fontSize: safeTextSize,
        textPosition: barcodeTextPosition,
        textMargin: 2,
        ...(fontFamilyForRendering === "default"
          ? {}
          : { font: fontFamilyForRendering }),
      });
    } catch (error) {
      svg.innerHTML = "";
      if (errorRef.current) {
        const detail =
          error instanceof Error
            ? error.message
            : typeof error === "string"
              ? error
              : "Unknown barcode error.";
        errorRef.current.textContent = `Invalid ${barcodeFormat}`;
        errorRef.current.title = detail;
        errorRef.current.hidden = false;
      }
    }
  }, [
    barcodeValue,
    barcodeFormat,
    displayValue,
    showBarcodeText,
    barcodeTextPosition,
    safeTextSize,
    fontFamilyForRendering,
    extraLabelTextSize,
    isValid,
    heightPx,
    paddingPx,
    extraLabelText,
  ]);

  return (
    <div
      style={{
        width: `${widthPx}px`,
        height: `${heightPx}px`,
        padding: `${paddingPx}px`,
      }}
      className="relative flex items-center justify-center overflow-hidden border border-dashed border-gray-300 bg-white box-border shrink-0"
    >
      {isValid ? (
        extraLabelText ? (
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <svg ref={svgRef} className="h-full min-h-0 min-w-0 w-full flex-1" />
            <span
              style={{
                fontFamily:
                  fontFamilyForRendering === "default"
                    ? undefined
                    : fontFamilyForRendering,
                fontSize: `${extraLabelTextSize}px`,
                lineHeight: `${extraLabelTextSize + 4}px`,
              }}
              className="w-full shrink-0 overflow-hidden text-center font-semibold text-black"
            >
              {extraLabelText}
            </span>
          </div>
        ) : (
          <svg ref={svgRef} className="w-full h-full" />
        )
      ) : (
        <span
          title={`No data is available for ${barcodeFormat}.`}
          className="text-center text-xs text-red-500"
        >
          Invalid {barcodeFormat}
        </span>
      )}
      <span
        ref={errorRef}
        hidden
        role="status"
        aria-live="polite"
        className="absolute inset-0 flex items-center justify-center bg-white/90 text-center text-xs text-red-500"
      />
    </div>
  );
}