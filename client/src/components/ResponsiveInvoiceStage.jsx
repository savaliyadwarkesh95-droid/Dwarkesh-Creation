import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, ZoomIn } from 'lucide-react';

const BASE_WIDTH = 794;

/**
 * Responsive container for the fixed-proportion A4 invoice sheet (794px wide).
 * Scales the invoice proportionally on narrow screens (phones/tablets) with a 1-tap toggle to 100% zoom.
 */
export default function ResponsiveInvoiceStage({ children, defaultFit = true }) {
  const containerRef = useRef(null);
  const sheetRef = useRef(null);

  const [fitToScreen, setFitToScreen] = useState(defaultFit);
  const [scale, setScale] = useState(1);
  const [sheetHeight, setSheetHeight] = useState(1123);

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined;

    const updateMetrics = () => {
      if (containerRef.current) {
        const availableWidth = containerRef.current.clientWidth;
        if (availableWidth > 0) {
          setScale(Math.min(1, availableWidth / BASE_WIDTH));
        }
      }
      if (sheetRef.current) {
        const h = sheetRef.current.offsetHeight;
        if (h > 0) setSheetHeight(h);
      }
    };

    updateMetrics();

    const observer = new ResizeObserver(updateMetrics);
    if (containerRef.current) observer.observe(containerRef.current);
    if (sheetRef.current) observer.observe(sheetRef.current);

    return () => observer.disconnect();
  }, [fitToScreen]);

  const isScaledDown = fitToScreen && scale < 0.99;

  return (
    <div ref={containerRef} className="w-full">
      {/* Mobile / Tablet Zoom Toggle (only visible when screen is narrower than 794px) */}
      {scale < 0.99 && (
        <div className="no-print mb-3 flex items-center justify-between gap-2 rounded-xl border border-[#E5D8C0] bg-[#FFFDF8] px-3 py-2 text-xs">
          <span className="font-semibold text-[#6E5D4F]">
            {fitToScreen
              ? `Fitted to screen (${Math.round(scale * 100)}%)`
              : 'Full size (scroll horizontally)'}
          </span>
          <button
            type="button"
            onClick={() => setFitToScreen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-maroon-700/25 bg-maroon-50 px-2.5 py-1 font-bold text-maroon-800 transition hover:bg-maroon-100"
          >
            {fitToScreen ? (
              <>
                <ZoomIn className="h-3.5 w-3.5" />
                100% Zoom
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                Fit to Screen
              </>
            )}
          </button>
        </div>
      )}

      {isScaledDown ? (
        <div
          className="mx-auto overflow-hidden"
          style={{
            width: `${Math.floor(BASE_WIDTH * scale)}px`,
            height: `${Math.ceil(sheetHeight * scale)}px`,
          }}
        >
          <div
            ref={sheetRef}
            className="print-only-sheet"
            style={{
              width: `${BASE_WIDTH}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            {children}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto pb-4">
          <div ref={sheetRef} className="mx-auto w-[794px] print-only-sheet">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
