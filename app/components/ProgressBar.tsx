"use client";

interface ProgressBarProps {
  current: number;
  total: number;
  filename: string;
}

export default function ProgressBar({ current, total, filename }: ProgressBarProps) {
  const pct = total === 0 ? 0 : Math.round((current / total) * 100);

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-gray-600">
        <span className="truncate max-w-[70%]">{filename}</span>
        <span>{current} / {total}</span>
      </div>
      <div className="h-3 rounded-full bg-gray-200 overflow-hidden">
        <div
          className="h-full rounded-full bg-blue-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-center text-sm text-gray-500">{pct}%</p>
    </div>
  );
}
