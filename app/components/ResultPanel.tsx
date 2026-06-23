"use client";

import { CheckCircle, AlertCircle, Download } from "lucide-react";
import { formatBytes, calcReductionRate } from "@/lib/utils";

export interface FileResult {
  name: string;
  originalSize: number;
  compressedSize: number;
  status: "done" | "error";
  error?: string;
}

interface ResultPanelProps {
  results: FileResult[];
  totalOriginal: number;
  totalCompressed: number;
  onDownload: () => void;
  downloading: boolean;
}

export default function ResultPanel({
  results,
  totalOriginal,
  totalCompressed,
  onDownload,
  downloading,
}: ResultPanelProps) {
  const reduction = calcReductionRate(totalOriginal, totalCompressed);

  return (
    <div className="space-y-4">
      {/* サマリー */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 p-5 text-center">
        <p className="text-sm text-gray-500 mb-1">合計サイズ</p>
        <div className="flex items-center justify-center gap-3 text-2xl font-bold">
          <span className="text-gray-400">{formatBytes(totalOriginal)}</span>
          <span className="text-gray-300">→</span>
          <span className="text-blue-600">{formatBytes(totalCompressed)}</span>
        </div>
        <p className="mt-2 text-green-600 font-semibold text-lg">
          {reduction}% 削減
        </p>
      </div>

      {/* ログ */}
      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
        {results.map((r, i) => (
          <div
            key={i}
            className="rounded-lg border bg-white px-4 py-3 text-sm"
          >
            <div className="flex items-center gap-2">
              {r.status === "done" ? (
                <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
              )}
              <span className="font-medium text-gray-700 truncate">
                {r.name}
              </span>
            </div>
            {r.status === "done" ? (
              <p className="mt-1 ml-6 text-gray-500">
                {formatBytes(r.originalSize)} → {formatBytes(r.compressedSize)}

                <span className="text-green-600 font-medium">
                  {calcReductionRate(r.originalSize, r.compressedSize)}% 削減
                </span>
              </p>
            ) : (
              <p className="mt-1 ml-6 text-red-400">{r.error}</p>
            )}
          </div>
        ))}
      </div>

      {/* ダウンロードボタン */}
      <button
        onClick={onDownload}
        disabled={downloading}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white font-semibold py-3 transition-colors"
      >
        <Download className="h-5 w-5" />
        {downloading ? "準備中..." : "ZIPでダウンロード"}
      </button>
    </div>
  );
}
