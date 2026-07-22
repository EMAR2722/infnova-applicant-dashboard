interface BarChartProps {
  data: Record<string, number>;
  color?: string;
}

export function BarChart({ data, color = '#F97316' }: BarChartProps) {
  const entries = Object.entries(data);
  const maxValue = Math.max(...entries.map(([, value]) => value), 1);

  return (
    <div className="space-y-4">
      {entries.map(([label, value]) => {
        const percentage = (value / maxValue) * 100;
        const displayLabel = label.replace('-', ' ');
        return (
          <div key={label} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700 capitalize font-medium">{displayLabel}</span>
              <span className="text-gray-900 font-semibold">{value}</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${percentage}%`,
                  backgroundColor: color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
