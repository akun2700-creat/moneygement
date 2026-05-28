"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactMoney, formatMoney } from "@/lib/format";
import { Icon } from "@/components/icon";

const axisStyle = {
  fontSize: 12,
  fontWeight: 500,
  fill: "hsl(var(--muted-foreground))",
};

// Recharts renders legend text in a default dark color; force theme-aware text.
function renderLegendText(value: string) {
  return (
    <span style={{ color: "hsl(var(--foreground))", fontSize: 13 }}>
      {value}
    </span>
  );
}

function MoneyTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-card px-3 py-2 text-xs shadow-md">
      {label && <p className="mb-1 font-medium text-foreground">{label}</p>}
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span
            className="size-2 rounded-full"
            style={{ background: p.color || p.fill }}
          />
          <span className="text-muted-foreground">{p.name}:</span>
          <span className="font-medium text-foreground">
            {formatMoney(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export interface IncomeExpensePoint {
  label: string;
  income: number;
  expense: number;
}

export function IncomeExpenseBar({ data }: { data: IncomeExpensePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisStyle} />
        <YAxis
          tickFormatter={(v) => formatCompactMoney(v).replace("Rp", "")}
          tickLine={false}
          axisLine={false}
          tick={axisStyle}
          width={48}
        />
        <Tooltip content={<MoneyTooltip />} cursor={{ fill: "hsl(var(--muted))", opacity: 0.5 }} />
        <Legend
          wrapperStyle={{ paddingTop: 8 }}
          iconType="circle"
          formatter={renderLegendText}
        />
        <Bar dataKey="income" name="Pemasukan" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={34} />
        <Bar dataKey="expense" name="Pengeluaran" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={34} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export interface SeriesPoint {
  label: string;
  value: number;
}

export function NetWorthArea({ data }: { data: SeriesPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="nwFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisStyle} />
        <YAxis
          tickFormatter={(v) => formatCompactMoney(v).replace("Rp", "")}
          tickLine={false}
          axisLine={false}
          tick={axisStyle}
          width={48}
        />
        <Tooltip content={<MoneyTooltip />} />
        <Area
          type="monotone"
          dataKey="value"
          name="Net worth"
          stroke="#10b981"
          strokeWidth={2.5}
          fill="url(#nwFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export interface DonutDatum {
  name: string;
  value: number;
  color: string;
}

export function CategoryDonut({ data }: { data: DonutDatum[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={64}
          outerRadius={96}
          paddingAngle={3}
          cornerRadius={4}
          strokeWidth={0}
        >
          {data.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
        </Pie>
        <Tooltip
          content={({ active, payload }: any) => {
            if (!active || !payload?.length) return null;
            const d = payload[0];
            const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
            return (
              <div className="rounded-lg border bg-card px-3 py-2 text-xs shadow-md">
                <p className="font-medium text-foreground">{d.name}</p>
                <p className="text-muted-foreground">
                  {formatMoney(d.value)} · {pct}%
                </p>
              </div>
            );
          }}
        />
        <Legend
          iconType="circle"
          layout="vertical"
          align="right"
          verticalAlign="middle"
          formatter={renderLegendText}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export interface ConicDatum {
  name: string;
  value: number;
  color: string;
  icon?: string;
}

/** CSS conic-gradient donut with a center total + icon legend (matches mockup). */
export function ConicDonut({
  data,
  totalLabel,
}: {
  data: ConicDatum[];
  totalLabel?: string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let acc = 0;
  const stops = data
    .map((d) => {
      const start = (acc / total) * 100;
      acc += d.value;
      const end = (acc / total) * 100;
      return `${d.color} ${start}% ${end}%`;
    })
    .join(", ");
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col xl:flex-row">
      <div className="relative size-36 shrink-0">
        <div
          className="size-36 rounded-full"
          style={{ background: `conic-gradient(${stops})` }}
        />
        <div className="absolute inset-0 m-auto flex size-20 flex-col items-center justify-center rounded-full bg-card">
          <span className="text-[10px] text-muted-foreground">Total</span>
          {totalLabel && <span className="num text-sm font-bold">{totalLabel}</span>}
        </div>
      </div>
      <ul className="w-full space-y-1.5 text-xs">
        {data.map((d) => (
          <li key={d.name} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              {d.icon ? (
                <span style={{ color: d.color }}>
                  <Icon name={d.icon} className="size-3.5" />
                </span>
              ) : (
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: d.color }}
                />
              )}
              {d.name}
            </span>
            <span className="num font-medium text-muted-foreground">
              {Math.round((d.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MiniArea({ data, color = "#10b981" }: { data: SeriesPoint[]; color?: string }) {
  return (
    <ResponsiveContainer width="100%" height={48}>
      <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="miniFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill="url(#miniFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
