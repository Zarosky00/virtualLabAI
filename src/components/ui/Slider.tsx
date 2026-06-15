interface Props {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}

export function Slider({ label, unit, value, min, max, step = 0.5, onChange, disabled }: Props) {
  return (
    <div className={disabled ? 'opacity-50 pointer-events-none' : ''}>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-sm font-medium text-text1">{label}</span>
        <span className="font-mono text-lg text-cyan">
          {value.toFixed(step < 1 ? 1 : 0)}
          <span className="text-text1 text-sm ml-1">{unit}</span>
        </span>
      </div>
      <input
        type="range"
        className="neon-range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        aria-label={label}
      />
      <div className="flex justify-between text-[11px] text-text1/60 mt-1 font-mono">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}
