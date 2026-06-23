"use client";

import { FileImage, FileText, X } from "lucide-react";
import { formatBytes } from "@/lib/utils";

interface FileListProps {
  files: File[];
  onRemove: (index: number) => void;
}

export default function FileList({ files, onRemove }: FileListProps) {
  if (files.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-600">
        選択中のファイル ({files.length}件)
      </p>
      <ul className="space-y-1 max-h-48 overflow-y-auto pr-1">
        {files.map((file, i) => (
          <li
            key={`${file.name}-${i}`}
            className="flex items-center gap-2 rounded-lg bg-white border border-gray-200 px-3 py-2 text-sm"
          >
            {file.type === "application/pdf" ? (
              <FileText className="h-4 w-4 text-red-400 shrink-0" />
            ) : (
              <FileImage className="h-4 w-4 text-blue-400 shrink-0" />
            )}
            <span className="flex-1 truncate text-gray-700">{file.name}</span>
            <span className="text-gray-400 text-xs shrink-0">
              {formatBytes(file.size)}
            </span>
            <button
              onClick={() => onRemove(i)}
              className="text-gray-300 hover:text-red-400 transition-colors shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
