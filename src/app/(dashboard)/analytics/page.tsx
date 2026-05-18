"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Skeleton } from "@/components/ui";
import { useUsageSummary, useDailyChart, useMonthlyChart } from "@/hooks";
import { formatNumber } from "@/lib/utils";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend, PieChart, Pie, Cell,
} from "recharts";
import { format } from "date-fns";

const DAYS_OPTIONS = [7, 14, 30, 60, 90];
const COLORS = ["hsl(221.2 83.2% 53.3%)", "hsl(0 84.2% 60.2%)"];

export default function AnalyticsPage() {
  const [days, setDays] = useState(30);
  const { data: summary, isLoading: summaryLoading } = useUsageSummary(days);
  const { data: daily } = useDailyChart(days);
  const { data: monthly } = useMonthlyChart(6);

  const pieData = summary
    ? [
        { name: "Success", value: summary.total_requests - summary.error_requests },
        { name: "Errors", value: summary.error_requests },
      ]
    : [];

  return (
    <DashboardShell title="Analytics">
      {/* Time window toggle */}
      <div className="flex items-center gap-2 mb-6">
        <span className="text-sm text-muted-foreground mr-1">Window:</span>
        {DAYS_OPTIONS.map((d) => (
          <button
            key={d}
            onClick={() => setDays(d)}
            className={`px-3 py-1 rounded-md text-sm transition-colors ${
              days === d
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            {d}d
          </button>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 mb-6">
        {[
          { label: "Total Requests", value: summaryLoading ? null : formatNumber(summary?.total_requests ?? 0) },
          { label: "Error Requests", value: summaryLoading ? null : formatNumber(summary?.error_requests ?? 0) },
          { label: "Success Rate", value: summaryLoading ? null : `${summary?.success_rate ?? 100}%` },
          { label: "Avg Latency", value: summaryLoading ? null : `${summary?.avg_response_ms ?? 0}ms` },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="pt-6">
              <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
              {item.value === null ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <p className="text-2xl font-bold">{item.value}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Area chart + Pie */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Daily request trend</CardTitle>
            <CardDescription>Success vs errors over the last {days} days</CardDescription>
          </CardHeader>
          <CardContent>
            {!daily ? (
              <Skeleton className="h-56 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={daily} margin={{ left: -20 }}>
                  <defs>
                    {COLORS.map((c, i) => (
                      <linearGradient key={i} id={`g${i}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={c} stopOpacity={0.2} />
                        <stop offset="95%" stopColor={c} stopOpacity={0} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tickFormatter={(v) => format(new Date(v), "MMM d")} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6 }} labelFormatter={(v) => format(new Date(v), "MMM d, yyyy")} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="count" name="Requests" stroke={COLORS[0]} fill={`url(#g0)`} strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="errors" name="Errors" stroke={COLORS[1]} fill={`url(#g1)`} strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Request breakdown</CardTitle>
            <CardDescription>Success vs error ratio</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            {!summary ? (
              <Skeleton className="h-48 w-48 rounded-full" />
            ) : (
              <div className="text-center">
                <ResponsiveContainer width={200} height={200}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-4 mt-2">
                  {pieData.map((d, i) => (
                    <div key={d.name} className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i] }} />
                      <span className="text-xs text-muted-foreground">{d.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly bar chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Monthly volume (6 months)</CardTitle>
        </CardHeader>
        <CardContent>
          {!monthly ? (
            <Skeleton className="h-48 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthly} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="count" name="Requests" fill={COLORS[0]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="errors" name="Errors" fill={COLORS[1]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
