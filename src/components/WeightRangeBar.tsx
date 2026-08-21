import { getWeightRange } from '../lib/bodyfat';
import { getBandColor, getBandLabel } from '../lib/classification';

const kg = (v: number) => `${v.toFixed(1).replace('.', ',')} kg`;

export function WeightRangeBar({ heightCm, weightKg }: { heightCm: number; weightKg: number }) {
  const range = getWeightRange(heightCm, weightKg);

  const scaleMin = range.idealMin * 0.75;
  const scaleMax = range.overweightMax * 1.15;
  const pct = (v: number) => ((v - scaleMin) / (scaleMax - scaleMin)) * 100;
  const clamped = Math.min(100, Math.max(0, pct(weightKg)));

  const segments = [
    { band: 'low' as const, width: pct(range.idealMin) },
    { band: 'ideal' as const, width: pct(range.idealMax) - pct(range.idealMin) },
    { band: 'overweight' as const, width: pct(range.overweightMax) - pct(range.idealMax) },
    { band: 'high' as const, width: 100 - pct(range.overweightMax) },
  ];

  return (
    <div className="p-4 bg-white rounded-xl border border-line-light">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-xs text-ink-400">
          Faixa saudável para {(heightCm / 100).toFixed(2).replace('.', ',')} m
        </p>
        <p
          className="text-sm font-bold text-onix"
          style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
        >
          {kg(range.idealMin)} – {kg(range.idealMax)}
        </p>
      </div>

      <div className="mt-3 relative">
        <div className="h-3 rounded-full overflow-hidden flex">
          {segments.map((s) => (
            <div
              key={s.band}
              className="h-full"
              style={{ width: `${s.width}%`, backgroundColor: getBandColor(s.band) }}
            />
          ))}
        </div>
        <div
          className="absolute -top-1 w-1 h-5 rounded-full bg-onix border-2 border-white"
          style={{ left: `${clamped}%`, transform: 'translateX(-50%)' }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between">
        <p className="text-xs text-ink-400">
          Peso atual{' '}
          <span style={{ fontFamily: 'var(--font-mono)' }} className="text-onix font-semibold">
            {kg(weightKg)}
          </span>
        </p>
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: `${getBandColor(range.band)}20`, color: getBandColor(range.band) }}
        >
          {getBandLabel(range.band)}
        </span>
      </div>
    </div>
  );
}
