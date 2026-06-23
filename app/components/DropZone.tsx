"use client";

import { useCallback, useState } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropZoneProps {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
}

const ACCEPTED = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

export default function DropZone({ onFiles, disabled }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files) return;
      const valid = Array.from(files).filter((f) => ACCEPTED.includes(f.type));
      if (valid.length > 0) onFiles(valid);
    },
    [onFiles]
  );

  return (
    <label
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed cursor-pointer transition-colors p-10 text-center",
        dragging
          ? "border-blue-500 bg-blue-50"
          : "border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50/50",
        disabled && "pointer-events-none opacity-50"
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      <input
        type="file"
        className="hidden"
        multiple
        accept=".jpg,.jpeg,.png,.webp,.pdf"
        disabled={disabled}
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="rounded-full bg-blue-100 p-4">
        <Upload className="h-8 w-8 text-blue-500" />
      </div>
      <div>
        <p className="text-lg font-semibold text-gray-700">
          ここにファイルをドロップ
        </p>
        <p className="text-sm text-gray-500 mt-1">
          またはクリックして選択
        </p>
      </div>
      <p className="text-xs text-gray-400">
        対応形式: JPG / PNG / WEBP / PDF
      </p>
    </label>
  );
}
