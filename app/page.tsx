"use client";

import { useState, useCallback } from "react";
import DropZone from "./components/DropZone";
import FileList from "./components/FileList";
import ProgressBar from "./components/ProgressBar";
import ResultPanel, { FileResult } from "./components/ResultPanel";
import { compressImage, CompressionMode } from "@/lib/imageCompressor";
import { compressPdf } from "@/lib/pdfCompressor";
import { createZip, downloadBlob, ZipEntry } from "@/lib/zipper";

type Step = "idle" | "processing" | "done";

const MODE_LABELS: { value: CompressionMode; label: string; desc: string }[] = [
  { value: "auto", label: "自動", desc: "バランスよく圧縮" },
  { value: "quality", label: "高画質", desc: "画質を優先" },
  { value: "aggressive", label: "高圧縮", desc: "サイズを最優先" },
];

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [targetMB, setTargetMB] = useState(10);
  const [mode, setMode] = useState<CompressionMode>("auto");
  const [step, setStep] = useState<Step>("idle");
  const [progress, setProgress] = useState({ current: 0, total: 0, filename: "" });
  const [results, setResults] = useState<FileResult[]>([]);
  const [zipEntries, setZipEntries] = useState<ZipEntry[]>([]);
  const [downloading, setDownloading] = useState(false);

  const addFiles = useCallback((incoming: File[]) => {
    setFiles((prev) => {
      const names = new Set(prev.map((f) => f.name));
      return [...prev, ...incoming.filter((f) => !names.has(f.name))];
    });
    setStep("idle");
    setResults([]);
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleCompress = async () => {
    if (files.length === 0) return;
    setStep("processing");
    setResults([]);

    const newResults: FileResult[] = [];
    const entries: ZipEntry[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setProgress({ current: i + 1, total: files.length, filename: file.name });

      try {
        if (file.type === "application/pdf") {
          const result = await compressPdf(file);
          newResults.push({
            name: result.name,
            originalSize: result.originalSize,
            compressedSize: result.compressedSize,
            status: "done",
          });
          entries.push({ name: result.name, blob: result.blob });
        } else {
          const result = await compressImage(file, targetMB, mode);
          newResults.push({
            name: result.name,
            originalSize: result.originalSize,
            compressedSize: result.compressedSize,
            status: "done",
          });
          entries.push({ name: result.name, blob: result.blob });
        }
      } catch (e) {
        newResults.push({
          name: file.name,
          originalSize: file.size,
          compressedSize: file.size,
          status: "error",
          error: e instanceof Error ? e.message : "圧縮に失敗しました",
        });
      }
    }

    setResults(newResults);
    setZipEntries(entries);
    setStep("done");
  };

  const handleDownload = async () => {
    if (zipEntries.length === 0) return;
    setDownloading(true);
    try {
      if (zipEntries.length === 1) {
        downloadBlob(zipEntries[0].blob, zipEntries[0].name);
      } else {
        const zip = await createZip(zipEntries);
        downloadBlob(zip, "karugaru_compressed.zip");
      }
    } finally {
      setDownloading(false);
    }
  };

  const totalOriginal = results.reduce((s, r) => s + r.originalSize, 0);
  const totalCompressed = results.reduce((s, r) => s + r.compressedSize, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-indigo-50 py-10 px-4">
      <div className="max-w-xl mx-auto space-y-6">
        {/* ヘッダー */}
        <header className="text-center">
          <h1 className="text-3xl font-bold text-blue-700">かるがる圧縮</h1>
          <p className="text-gray-500 mt-1">画像・PDFを簡単に軽量化</p>
        </header>

        {/* ドロップエリア */}
        <DropZone onFiles={addFiles} disabled={step === "processing"} />

        {/* ファイル一覧 */}
        <FileList files={files} onRemove={removeFile} />

        {/* 設定 */}
        {files.length > 0 && step !== "processing" && (
          <div className="rounded-2xl bg-white border border-gray-200 p-5 space-y-5">
            {/* 目標サイズ */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                目標サイズ
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={targetMB}
                  onChange={(e) => setTargetMB(Number(e.target.value))}
                  className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-center text-lg font-bold focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <span className="text-gray-600 font-medium">MB 以下</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                ※ 安全マージンとして目標の95%を目指します
              </p>
            </div>

            {/* クイック選択 */}
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2">よく使うサイズ</p>
              <div className="flex gap-2 flex-wrap">
                {[1, 5, 10, 25].map((mb) => (
                  <button
                    key={mb}
                    onClick={() => setTargetMB(mb)}
                    className={`rounded-full px-3 py-1 text-sm border transition-colors ${
                      targetMB === mb
                        ? "bg-blue-500 text-white border-blue-500"
                        : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"
                    }`}
                  >
                    {mb}MB
                  </button>
                ))}
              </div>
            </div>

            {/* モード（画像のみ適用） */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                圧縮モード <span className="text-xs font-normal text-gray-400">（画像のみ）</span>
              </label>
              <div className="flex gap-2">
                {MODE_LABELS.map((m) => (
                  <button
                    key={m.value}
                    onClick={() => setMode(m.value)}
                    className={`flex-1 rounded-xl border px-3 py-2 text-sm text-center transition-colors ${
                      mode === m.value
                        ? "bg-blue-500 text-white border-blue-500"
                        : "bg-white text-gray-600 border-gray-200 hover:border-blue-300"
                    }`}
                  >
                    <div className="font-semibold">{m.label}</div>
                    <div className="text-xs opacity-75 mt-0.5">{m.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 実行ボタン */}
            <button
              onClick={handleCompress}
              className="w-full rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 text-lg transition-colors shadow-md hover:shadow-lg"
            >
              圧縮開始
            </button>
          </div>
        )}

        {/* 進捗 */}
        {step === "processing" && (
          <div className="rounded-2xl bg-white border border-gray-200 p-5">
            <p className="text-sm font-semibold text-gray-600 mb-4">圧縮中...</p>
            <ProgressBar
              current={progress.current}
              total={progress.total}
              filename={progress.filename}
            />
          </div>
        )}

        {/* 結果 */}
        {step === "done" && results.length > 0 && (
          <div className="rounded-2xl bg-white border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-600 mb-4">完了</h2>
            <ResultPanel
              results={results}
              totalOriginal={totalOriginal}
              totalCompressed={totalCompressed}
              onDownload={handleDownload}
              downloading={downloading}
            />
            <button
              onClick={() => {
                setFiles([]);
                setResults([]);
                setZipEntries([]);
                setStep("idle");
              }}
              className="mt-3 w-full rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-50 py-2 text-sm transition-colors"
            >
              新しくファイルを追加
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
