import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import type { Database } from '../lib/database.types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './Card';
import { PROTOCOL_LABELS } from '../lib/bodyfat';
import { getBandColor, getBandLabel } from '../lib/classification';

type Assessment = Database['public']['Tables']['assessments']['Row'];

interface EvolutionChartProps {
  assessments: Assessment[];
}

export function EvolutionChart({ assessments }: EvolutionChartProps) {
  if (assessments.length < 2) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Evolução</CardTitle>
          <CardDescription>Acompanhe o progresso ao longo do tempo</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-ink-400">
            <p className="text-sm">Precisa de pelo menos 2 avaliações para mostrar evolução</p>
            <p className="text-xs text-ink-300 mt-1">
              {assessments.length === 0 ? 'Nenhuma avaliação ainda' : '1 avaliação registrada'}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const chartData = [...assessments]
    .reverse()
    .map((a) => ({
      date: new Date(a.created_at).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
      }),
      fullDate: new Date(a.created_at).toLocaleDateString('pt-BR'),
      bodyFat: Number(a.body_fat_percentage.toFixed(1)),
      fatMass: Number(a.fat_mass.toFixed(1)),
      leanMass: Number(a.lean_mass.toFixed(1)),
      protocol: a.protocol,
      formula: a.formula,
    }));

  const firstBF = chartData[0].bodyFat;
  const lastBF = chartData[chartData.length - 1].bodyFat;
  const bfDiff = lastBF - firstBF;
  const trend = bfDiff < 0 ? 'decreasing' : bfDiff > 0 ? 'increasing' : 'stable';

  const firstFatMass = chartData[0].fatMass;
  const lastFatMass = chartData[chartData.length - 1].fatMass;
  const fatMassDiff = lastFatMass - firstFatMass;

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="p-4 bg-white rounded-xl border border-line-light">
          <p className="text-xs text-ink-400">Avaliações</p>
          <p className="text-xl font-bold text-onix" style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
            {assessments.length}
          </p>
        </div>
        <div className="p-4 bg-white rounded-xl border border-line-light">
          <p className="text-xs text-ink-400">Variação %G</p>
          <p
            className="text-xl font-bold"
            style={{
              fontFamily: 'var(--font-mono)',
              fontVariantNumeric: 'tabular-nums',
              color: trend === 'decreasing' ? '#0C7E54' : trend === 'increasing' ? '#C2410C' : '#55564E',
            }}
          >
            {bfDiff > 0 ? '+' : ''}{bfDiff.toFixed(1)}%
          </p>
        </div>
        <div className="p-4 bg-white rounded-xl border border-line-light">
          <p className="text-xs text-ink-400">Variação massa gorda</p>
          <p
            className="text-xl font-bold"
            style={{
              fontFamily: 'var(--font-mono)',
              fontVariantNumeric: 'tabular-nums',
              color: fatMassDiff < 0 ? '#0C7E54' : fatMassDiff > 0 ? '#C2410C' : '#55564E',
            }}
          >
            {fatMassDiff > 0 ? '+' : ''}{fatMassDiff.toFixed(1)} kg
          </p>
        </div>
        <div className="p-4 bg-white rounded-xl border border-line-light">
          <p className="text-xs text-ink-400">Período</p>
          <p className="text-xs font-bold text-onix" style={{ fontFamily: 'var(--font-mono)' }}>
            {chartData[0].fullDate} — {chartData[chartData.length - 1].fullDate}
          </p>
        </div>
      </div>

      {/* Body Fat % Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Percentual de Gordura Corporal</CardTitle>
          <CardDescription>Evolução ao longo das avaliações</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 sm:h-64 lg:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorBodyFat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0C7E54" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0C7E54" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#DEE0D0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: '#7C7E72' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#7C7E72' }}
                  tickLine={false}
                  axisLine={false}
                  domain={['dataMin - 2', 'dataMax + 2']}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#F6F7EB',
                    border: '1px solid #DEE0D0',
                    borderRadius: '12px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '13px',
                  }}
                  formatter={(value, name) => [
                    `${Number(value).toFixed(1)}%`,
                    name === 'bodyFat' ? 'Gordura Corporal' : String(name),
                  ]}
                  labelFormatter={(label) => {
                    const item = chartData.find((d) => d.date === label);
                    return item ? item.fullDate : String(label);
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="bodyFat"
                  stroke="#0C7E54"
                  strokeWidth={2}
                  fill="url(#colorBodyFat)"
                  dot={{
                    r: 4,
                    fill: '#0C7E54',
                    stroke: '#F6F7EB',
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 6,
                    fill: '#0C7E54',
                    stroke: '#F6F7EB',
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Fat Mass vs Lean Mass Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Composição Corporal</CardTitle>
          <CardDescription>Massa gorda vs massa magra</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 sm:h-64 lg:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DEE0D0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: '#7C7E72' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#7C7E72' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#F6F7EB',
                    border: '1px solid #DEE0D0',
                    borderRadius: '12px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '13px',
                  }}
                  formatter={(value, name) => [
                    `${Number(value).toFixed(1)} kg`,
                    name === 'fatMass' ? 'Massa Gorda' : 'Massa Magra',
                  ]}
                  labelFormatter={(label) => {
                    const item = chartData.find((d) => d.date === label);
                    return item ? item.fullDate : String(label);
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="fatMass"
                  stroke="#C2410C"
                  strokeWidth={2}
                  dot={{
                    r: 4,
                    fill: '#C2410C',
                    stroke: '#F6F7EB',
                    strokeWidth: 2,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="leanMass"
                  stroke="#6E8FA8"
                  strokeWidth={2}
                  dot={{
                    r: 4,
                    fill: '#6E8FA8',
                    stroke: '#F6F7EB',
                    strokeWidth: 2,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#C2410C' }} />
              <span className="text-sm text-ink-400">Massa Gorda</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#6E8FA8' }} />
              <span className="text-sm text-ink-400">Massa Magra</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assessment history */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico detalhado</CardTitle>
          <CardDescription>Registro completo de cada avaliação</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {/* Mobile: cards */}
          <div className="md:hidden divide-y divide-line-light">
            {assessments.map((a) => (
              <div key={a.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-onix">
                    {new Date(a.created_at).toLocaleDateString('pt-BR')}
                  </span>
                  <span
                    className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
                    style={{
                      backgroundColor: `${getBandColor(a.classification)}20`,
                      color: getBandColor(a.classification),
                    }}
                  >
                    {getBandLabel(a.classification)}
                  </span>
                </div>
                <p
                  className="text-2xl font-bold text-onix"
                  style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                >
                  {a.body_fat_percentage.toFixed(1)}%
                </p>
                <div className="grid grid-cols-3 gap-2 text-xs text-ink-400">
                  <div>
                    <span>Gorda</span>
                    <p className="font-semibold text-onix" style={{ fontFamily: 'var(--font-mono)' }}>{a.fat_mass.toFixed(1)} kg</p>
                  </div>
                  <div>
                    <span>Magra</span>
                    <p className="font-semibold text-onix" style={{ fontFamily: 'var(--font-mono)' }}>{a.lean_mass.toFixed(1)} kg</p>
                  </div>
                  <div>
                    <span>IMC</span>
                    <p className="font-semibold text-onix" style={{ fontFamily: 'var(--font-mono)' }}>{a.bmi.toFixed(1)}</p>
                  </div>
                </div>
                <p className="text-xs text-ink-300">{PROTOCOL_LABELS[a.protocol]}</p>
              </div>
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-paper">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wider">Data</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wider">%G</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wider">Classif.</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wider">Gorda</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wider">Magra</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wider">IMC</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wider">Protocolo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-light">
                {assessments.map((a) => (
                  <tr key={a.id} className="hover:bg-paper transition-colors">
                    <td className="px-4 py-3 text-sm text-onix">
                      {new Date(a.created_at).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-onix" style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
                      {a.body_fat_percentage.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
                        style={{
                          backgroundColor: `${getBandColor(a.classification)}20`,
                          color: getBandColor(a.classification),
                        }}
                      >
                        {getBandLabel(a.classification)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-onix" style={{ fontFamily: 'var(--font-mono)' }}>{a.fat_mass.toFixed(1)} kg</td>
                    <td className="px-4 py-3 text-sm text-onix" style={{ fontFamily: 'var(--font-mono)' }}>{a.lean_mass.toFixed(1)} kg</td>
                    <td className="px-4 py-3 text-sm text-onix" style={{ fontFamily: 'var(--font-mono)' }}>{a.bmi.toFixed(1)}</td>
                    <td className="px-4 py-3 text-xs text-ink-400">{PROTOCOL_LABELS[a.protocol]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
