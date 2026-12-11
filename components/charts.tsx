'use client';

import React from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { compact } from '@/lib/format';

export const SERIES = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)'];
const AXIS = { stroke: 'var(--axis)', tick: { fill: '#666666', fontSize: 11.5 }, tickLine: false, axisLine: { stroke: 'var(--axis)' } };

type Fmt = (v: number) => string;

function TooltipBox({ active, payload, label, fmt, labels }: { active?: boolean; payload?: { name: string; value: number; color: string; dataKey: string }[]; label?: string; fmt: Fmt; labels?: Record<string, string> }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-[12px] shadow-[var(--shadow-pop)]">
      {label && <div className="mb-1 font-semibold text-[var(--ink)]">{label}</div>}
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-[var(--ink-2)]">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          <span>{labels?.[p.dataKey] ?? p.name}</span>
          <span className="ml-auto pl-3 font-semibold text-[var(--ink)] tnum">{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export function Legend({ items }: { items: { label: string; color: string; dashed?: boolean }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#666666]">
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-1.5">
          {i.dashed ? <span className="w-3.5 border-t-[1.5px] border-dashed border-[#666]" /> : <span className="size-2.5 rounded-[3px]" style={{ background: i.color }} />}{i.label}
        </span>
      ))}
    </div>
  );
}

export function TrendArea({ data, xKey, series, height = 240, fmt = (v) => compact(v), labels }: { data: Record<string, string | number>[]; xKey: string; series: string[]; height?: number; fmt?: Fmt; labels?: Record<string, string> }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s} id={`g-${s}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={SERIES[i]} stopOpacity={0.14} />
              <stop offset="100%" stopColor={SERIES[i]} stopOpacity={0.02} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid stroke="var(--grid)" vertical={false} />
        <XAxis dataKey={xKey} {...AXIS} />
        <YAxis {...AXIS} axisLine={false} tickFormatter={fmt} width={56} />
        <Tooltip content={<TooltipBox fmt={(v) => v.toLocaleString('en-PK')} labels={labels} />} cursor={{ stroke: '#999', strokeWidth: 1 }} />
        {series.map((s, i) => (
          <Area key={s} type="monotone" dataKey={s} name={labels?.[s] ?? s} stroke={SERIES[i]} strokeWidth={2} fill={`url(#g-${s})`} activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }} dot={false} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function Lines({ data, xKey, series, height = 240, fmt = (v) => compact(v), labels, reference }: { data: Record<string, string | number>[]; xKey: string; series: string[]; height?: number; fmt?: Fmt; labels?: Record<string, string>; reference?: { y: number; label: string } }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
        <CartesianGrid stroke="var(--grid)" vertical={false} />
        <XAxis dataKey={xKey} {...AXIS} />
        <YAxis {...AXIS} axisLine={false} tickFormatter={fmt} width={56} />
        <Tooltip content={<TooltipBox fmt={(v) => v.toLocaleString('en-PK')} labels={labels} />} cursor={{ stroke: '#999', strokeWidth: 1 }} />
        {reference && <ReferenceLine y={reference.y} stroke="#666" strokeDasharray="6 4" strokeWidth={1.5} label={{ value: reference.label, position: 'insideTopRight', fill: '#666', fontSize: 11 }} />}
        {series.map((s, i) => (
          <Line key={s} type="monotone" dataKey={s} name={labels?.[s] ?? s} stroke={SERIES[i]} strokeWidth={2} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function Bars({ data, xKey, series, height = 240, stacked, fmt = (v) => compact(v), labels, horizontal, colors }: { data: Record<string, string | number>[]; xKey: string; series: string[]; height?: number; stacked?: boolean; fmt?: Fmt; labels?: Record<string, string>; horizontal?: boolean; colors?: string[] }) {
  const palette = colors ?? SERIES;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 8, right: 16, left: horizontal ? 8 : -8, bottom: 0 }} barGap={2} barCategoryGap={horizontal ? 8 : '28%'}>
        <CartesianGrid stroke="var(--grid)" vertical={!!horizontal} horizontal={!horizontal} />
        {horizontal ? (
          <>
            <XAxis type="number" {...AXIS} tickFormatter={fmt} />
            <YAxis type="category" dataKey={xKey} {...AXIS} width={132} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} {...AXIS} />
            <YAxis {...AXIS} axisLine={false} tickFormatter={fmt} width={56} />
          </>
        )}
        <Tooltip content={<TooltipBox fmt={(v) => v.toLocaleString('en-PK')} labels={labels} />} cursor={{ fill: 'rgb(0 0 0 / 4%)' }} />
        {series.map((s, i) => (
          <Bar key={s} dataKey={s} name={labels?.[s] ?? s} stackId={stacked ? 'a' : undefined} fill={palette[i]} maxBarSize={22}
            radius={stacked ? (i === series.length - 1 ? (horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]) : [0, 0, 0, 0]) : horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            stroke="#fff" strokeWidth={stacked ? 1 : 0} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Donut({ data, height = 200, center, colors }: { data: { name: string; value: number }[]; height?: number; center?: { value: string; label: string }; colors?: string[] }) {
  const palette = colors ?? SERIES;
  return (
    <div className="relative" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip content={<TooltipBox fmt={(v) => v.toLocaleString('en-PK')} />} />
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="72%" outerRadius="96%" paddingAngle={1.5} stroke="#fff" strokeWidth={2} startAngle={90} endAngle={-270}>
            {data.map((d, i) => <Cell key={d.name} fill={palette[i % palette.length]} />)}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      {center && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div><div className="font-[family-name:var(--font-display)] text-[17px] font-bold tracking-[-0.02em]">{center.value}</div><div className="text-[11.5px] text-[#666]">{center.label}</div></div>
        </div>
      )}
    </div>
  );
}

export function Spark({ data, color = 'var(--series-1)', height = 36 }: { data: number[]; color?: string; height?: number }) {
  const rows = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={rows} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
        <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

/** Table view for any chart (accessibility + exact values) */
export function ChartTable({ rows, columns }: { rows: Record<string, string | number>[]; columns: { key: string; label: string; fmt?: (v: number) => string }[] }) {
  return (
    <table className="w-full text-[12px]">
      <thead><tr className="border-b border-[var(--line)] text-left text-[var(--ink-3)]">{columns.map((c) => <th key={c.key} className="py-1.5 pr-3 font-medium">{c.label}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i} className="border-b border-[#f2f2f0] last:border-0">{columns.map((c) => <td key={c.key} className="py-1.5 pr-3 tnum">{typeof r[c.key] === 'number' && c.fmt ? c.fmt(r[c.key] as number) : String(r[c.key])}</td>)}</tr>)}</tbody>
    </table>
  );
}
