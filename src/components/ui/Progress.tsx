'use client';

interface ProgressProps {
  value: number;
  max?: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'pink' | 'navy' | 'blue' | 'success';
}

export default function Progress({
  value,
  max = 100,
  showLabel = false,
  size = 'md',
  color = 'pink'
}: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const heights = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  const colors = {
    pink: 'bg-[#FF0084]',
    navy: 'bg-[#1A1E47]',
    blue: 'bg-[#2F3BF5]',
    success: 'bg-green-500',
  };

  return (
    <div className="w-full">
      <div className={`w-full bg-gray-100 rounded-full overflow-hidden ${heights[size]}`}>
        <div
          className={`${colors[color]} ${heights[size]} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <div className="mt-1 text-right">
          <span className="text-sm text-gray-500">{Math.round(percentage)}%</span>
        </div>
      )}
    </div>
  );
}
