import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { ObservationColumn, ObservationRow, SimulationOutput } from '../../types/lab';

interface GraphsPanelProps {
  output: SimulationOutput;
  trials?: ObservationRow[];
  columns?: ObservationColumn[];
  compact?: boolean;
}

export const GraphsPanel: React.FC<GraphsPanelProps> = ({
  output,
  trials = [],
  columns = [],
  compact = false,
}) => {
  // Build dynamic user-recorded trial chart if numeric observations exist
  const numericCols = columns.filter((c) => {
    const sampleVal = trials[0]?.values[c.key];
    return typeof sampleVal === 'number' || (sampleVal !== undefined && !Number.isNaN(Number(sampleVal)));
  });

  const trialChartData = trials.map((t) => {
    const entry: Record<string, number | string> = {
      trial: `Trial ${t.trialNumber} (${t.source === 'sample' ? 'Sample' : 'Sim'})`,
    };
    numericCols.forEach((col) => {
      entry[col.key] = Number(t.values[col.key]);
    });
    return entry;
  });

  const calculatedCols = numericCols.filter((c) => c.category === 'calculated').slice(0, 2);

  return (
    <div className="space-y-4">
      <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-2' : 'lg:grid-cols-2'} gap-4`}>
        {output.chartData.map((chart) => {
          const xKey = chart.data.length > 0 ? Object.keys(chart.data[0])[0] : 'x';
          return (
            <div key={chart.id} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="mb-3">
                <h4 className="text-sm font-semibold text-navy-900">{chart.title}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{chart.subtitle} · Simulated model curve</p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {chart.type === 'bar' ? (
                    <BarChart data={chart.data} margin={{ top: 8, right: 12, left: 0, bottom: 16 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#475569' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                      <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', borderColor: '#cbd5e1' }} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      {chart.series.map((s) => (
                        <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={[3, 3, 0, 0]} />
                      ))}
                    </BarChart>
                  ) : (
                    <LineChart data={chart.data} margin={{ top: 8, right: 12, left: 0, bottom: 16 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey={xKey}
                        tick={{ fontSize: 11, fill: '#475569' }}
                        label={{ value: chart.xLabel, position: 'insideBottom', offset: -10, fontSize: 11, fill: '#64748b' }}
                      />
                      <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                      <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', borderColor: '#cbd5e1' }} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                      {chart.series.map((s) => (
                        <Line
                          key={s.key}
                          type="monotone"
                          dataKey={s.key}
                          name={s.name}
                          stroke={s.color}
                          strokeWidth={2.2}
                          dot={{ r: 3 }}
                          activeDot={{ r: 5 }}
                        />
                      ))}
                    </LineChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>
          );
        })}

        {trialChartData.length > 0 && calculatedCols.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="mb-3">
              <h4 className="text-sm font-semibold text-navy-900">Recorded Trials Comparison</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Auto-updates as you add, edit, or delete readings in the Observation Table
              </p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trialChartData} margin={{ top: 8, right: 12, left: 0, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="trial" tick={{ fontSize: 10, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', borderColor: '#cbd5e1' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  {calculatedCols.map((col, idx) => (
                    <Bar
                      key={col.key}
                      dataKey={col.key}
                      name={`${col.label} (${col.unit})`}
                      fill={idx === 0 ? '#0d9488' : '#0f2547'}
                      radius={[3, 3, 0, 0]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
