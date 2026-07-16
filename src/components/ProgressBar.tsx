interface ProgressBarProps {
  value: number;
  size?: "sm" | "md";
  showLabel?: boolean;
}

export default function ProgressBar({ value, size = "md", showLabel = true }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const height = size === "sm" ? "h-1.5" : "h-2.5";
  return (
    <div className="flex items-center gap-2">
      <div className={`flex-1 bg-gray-200 rounded-full ${height}`}>
        <div className={`${height} rounded-full transition-all duration-300 ${
          clamped === 100 ? "bg-green-500" : "bg-blue-500"
        }`} style={{ width: `${clamped}%` }} />
      </div>
      {showLabel && <span className="text-xs text-gray-500 w-9 text-right shrink-0">{clamped}%</span>}
    </div>
  );
}
