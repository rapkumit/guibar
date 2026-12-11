"use client";

import { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';

export function Barcode({ value }: { value: string }) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (svgRef.current) {
      JsBarcode(svgRef.current, value, {
        format: 'CODE128',
        width: 2,
        height: 100,
      });
    }
  }, [value]);

  return <svg ref={svgRef} />;
}
