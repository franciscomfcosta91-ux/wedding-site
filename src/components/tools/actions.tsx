"use client";

import { Download, Printer, RotateCcw } from "lucide-react";
import { toCsv, type CsvCell } from "@/lib/tools/csv";

export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ToolActions({
  labels,
  csv,
  onReset,
}: {
  labels: { print: string; exportCsv: string; reset: string };
  csv?: { filename: string; rows: () => CsvCell[][] };
  onReset?: () => void;
}) {
  return (
    <div className="no-print flex flex-wrap gap-2">
      <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
        <Printer aria-hidden className="size-4" /> {labels.print}
      </button>
      {csv && (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => downloadFile(csv.filename, toCsv(csv.rows()), "text/csv;charset=utf-8")}
        >
          <Download aria-hidden className="size-4" /> {labels.exportCsv}
        </button>
      )}
      {onReset && (
        <button type="button" className="btn text-muted hover:text-charcoal" onClick={onReset}>
          <RotateCcw aria-hidden className="size-4" /> {labels.reset}
        </button>
      )}
    </div>
  );
}

export function Stat({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div className={`border-t pt-3 ${emphasis ? "border-charcoal" : "border-border"}`}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={`mt-1 font-display ${emphasis ? "text-4xl" : "text-2xl"}`}>{value}</dd>
    </div>
  );
}
