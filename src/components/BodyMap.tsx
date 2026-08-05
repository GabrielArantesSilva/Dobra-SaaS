import { useMemo, useState } from 'react';
import Body from 'react-muscle-highlighter';
import { cn } from '../utils/cn';
import { FOLDS, PROTOCOL_FOLDS, type Sex, type Protocol } from '../lib/bodyfat';

interface BodyMapProps {
  sex: Sex;
  protocol: Protocol;
  values: Record<string, string>;
  activeFold?: string | null;
  onFoldClick?: (key: string) => void;
  mode?: 'input' | 'readonly';
  filter?: 'formula' | 'all' | 'trunk' | 'arms' | 'legs';
  showViewToggle?: boolean;
  activeView?: 'front' | 'back';
  onViewChange?: (view: 'front' | 'back') => void;
}

/**
 * Coordenadas percentuais dos pontos de dobra
 * mapeadas para o viewBox do library (724×1448).
 *
 * X: 0%=esquerda, 100%=direita
 * Y: 0%=topo, 100%=base
 *
 * Referência: viewBox "0 0 724 1448"
 */
const FOLD_POSITIONS: Record<string, { x: number; y: number; view: 'front' | 'back' }> = {
  peitoral:      { x: 37, y: 30, view: 'front' },
  axilar:        { x: 28, y: 34, view: 'front' },
  abdominal:     { x: 57, y: 40, view: 'front' },
  supraespinhal: { x: 58, y: 44, view: 'front' },
  suprailiaca:   { x: 63, y: 48, view: 'front' },
  subescapular:  { x: 61, y: 33, view: 'back' },
  biceps:        { x: 17, y: 38, view: 'front' },
  triceps:       { x: 82, y: 38, view: 'back' },
  coxa:          { x: 42, y: 68, view: 'front' },
  panturrilha:   { x: 44, y: 82, view: 'front' },
};

const FILTER_LABELS: Record<string, string> = {
  formula: 'Fórmula',
  all: 'Todas',
  trunk: 'Tronco',
  arms: 'Braços',
  legs: 'Pernas',
};

export function BodyMap({
  sex,
  protocol,
  values,
  activeFold = null,
  onFoldClick,
  mode = 'input',
  filter = 'formula',
  showViewToggle = true,
  activeView: controlledView,
  onViewChange,
}: BodyMapProps) {
  const [internalView, setInternalView] = useState<'front' | 'back'>('front');
  const activeView = controlledView ?? internalView;
  const setView = onViewChange ?? setInternalView;

  const requiredFolds = PROTOCOL_FOLDS[protocol][sex];
  const requiredSet = new Set(requiredFolds);

  const visibleFolds = useMemo(() => {
    return FOLDS.filter((fold) => {
      if (FOLD_POSITIONS[fold.key]?.view !== activeView) return false;
      if (filter === 'formula') return requiredSet.has(fold.key);
      if (filter === 'all') return true;
      return fold.group === filter;
    });
  }, [activeView, filter, requiredSet]);

  const filledCount = requiredFolds.filter((k) => {
    const v = values[k];
    return v !== undefined && v !== '' && parseFloat(v) > 0;
  }).length;

  const sumFolds = useMemo(() => {
    return requiredFolds.reduce((sum, k) => {
      const v = parseFloat(values[k] ?? '');
      return sum + (isNaN(v) ? 0 : v);
    }, 0);
  }, [requiredFolds, values]);

  return (
    <div className="space-y-3">
      {/* Filtros e vista */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1.5 bg-paper p-1.5 rounded-xl">
          {(['formula', 'all', 'trunk', 'arms', 'legs'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onFoldClick?.(`__filter:${f}`)}
              className={cn(
                'px-3 h-11 text-xs font-semibold rounded-lg transition-all duration-200 min-w-[44px] flex items-center justify-center',
                filter === f
                  ? 'bg-primary text-white'
                  : 'text-ink-400 hover:text-onix'
              )}
            >
              {FILTER_LABELS[f]}
            </button>
          ))}
        </div>
        {showViewToggle && (
          <div className="flex gap-1.5 bg-paper p-1.5 rounded-xl ml-auto">
            <button
              type="button"
              onClick={() => setView('front')}
              className={cn(
                'px-4 h-11 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center justify-center',
                activeView === 'front' ? 'bg-primary text-white' : 'text-ink-400 hover:text-onix'
              )}
            >
              Frente
            </button>
            <button
              type="button"
              onClick={() => setView('back')}
              className={cn(
                'px-4 h-11 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center justify-center',
                activeView === 'back' ? 'bg-primary text-white' : 'text-ink-400 hover:text-onix'
              )}
            >
              Costas
            </button>
          </div>
        )}
      </div>

      {/* Corpo + marcadores */}
      <div className="relative flex justify-center">
        <div className="relative" style={{ width: 200, height: 400 }}>
          {/* Silhueta do library — todas as partes com fill uniforme */}
          <div className="absolute inset-0">
            <Body
              gender={sex}
              side={activeView}
              data={[]}
              scale={1}
              border="#B8BAB0"
              defaultFill="#D8DACF"
              defaultStroke="#C4C6BC"
              defaultStrokeWidth={0.3}
            />
          </div>

          {/* Marcadores de dobra — SVG sobreposto */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
            style={{ pointerEvents: 'none' }}
          >
            {visibleFolds.map((fold) => {
              const pos = FOLD_POSITIONS[fold.key];
              if (!pos) return null;
              const val = values[fold.key] ?? '';
              const hasValue = val !== '' && parseFloat(val) > 0;
              const isActive = activeFold === fold.key;
              const isRequired = requiredSet.has(fold.key);

              return (
                <g
                  key={fold.key}
                  style={{ pointerEvents: 'auto', cursor: onFoldClick ? 'pointer' : 'default' }}
                  onClick={() => onFoldClick?.(fold.key)}
                >
                  {/* hit area */}
                  {onFoldClick && (
                    <circle cx={pos.x} cy={pos.y} r="5" fill="transparent" />
                  )}

                  {/* pulso */}
                  {isActive && hasValue && (
                    <circle cx={pos.x} cy={pos.y} r="3.5" fill="none" stroke="#5FBF9B" strokeWidth="0.2" strokeOpacity="0.6">
                      <animate attributeName="r" values="2.5;5;2.5" dur="2s" repeatCount="indefinite" />
                      <animate attributeName="stroke-opacity" values="0.6;0.1;0.6" dur="2s" repeatCount="indefinite" />
                    </circle>
                  )}

                  {/* leader line */}
                  {!hasValue && (
                    <line
                      x1={pos.x}
                      y1={pos.y}
                      x2={pos.x < 50 ? pos.x - 7 : pos.x + 7}
                      y2={pos.y}
                      stroke="#B8BAB0"
                      strokeWidth="0.15"
                    />
                  )}

                  {/* label nome */}
                  {!hasValue && mode === 'input' && (
                    <g>
                      <rect
                        x={pos.x < 50 ? pos.x - 13 : pos.x + 2}
                        y={pos.y - 2.2}
                        width="11"
                        height="4.4"
                        rx="1"
                        fill="#1A1A1A"
                        fillOpacity="0.88"
                      />
                      <text
                        x={pos.x < 50 ? pos.x - 7.5 : pos.x + 7.5}
                        y={pos.y + 0.2}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#E8EAE0"
                        fontSize="2"
                        fontFamily="var(--font-body)"
                        fontWeight="500"
                      >
                        {fold.label}
                      </text>
                    </g>
                  )}

                  {/* ─── Marcador com valor ─── */}
                  {hasValue ? (
                    <g>
                      <circle cx={pos.x} cy={pos.y} r="3.2" fill={isRequired ? '#0C7E54' : '#8A8C80'} fillOpacity="0.15" />
                      <circle cx={pos.x} cy={pos.y} r="2.4" fill={isRequired ? '#0C7E54' : '#8A8C80'} stroke="white" strokeWidth="0.4" />
                      <text
                        x={pos.x}
                        y={pos.y + 0.2}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="white"
                        fontSize="1.8"
                        fontFamily="var(--font-mono)"
                        fontWeight="600"
                      >
                        {parseFloat(val).toFixed(1)}
                      </text>
                    </g>
                  ) : (
                    <g>
                      <circle cx={pos.x} cy={pos.y} r="2" fill="white" stroke={isRequired ? '#0C7E54' : '#B8BAB0'} strokeWidth="0.4" />
                      <circle cx={pos.x} cy={pos.y} r="0.6" fill={isRequired ? '#0C7E54' : '#B8BAB0'} />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Contador e soma */}
      {mode === 'input' && (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold text-ink-400">
            {filledCount}/{requiredFolds.length} dobras
          </span>
          <span className="text-xs font-semibold text-ink-400" style={{ fontVariantNumeric: 'tabular-nums', fontFamily: 'var(--font-mono)' }}>
            Σ {sumFolds.toFixed(1)} mm
          </span>
        </div>
      )}
    </div>
  );
}
