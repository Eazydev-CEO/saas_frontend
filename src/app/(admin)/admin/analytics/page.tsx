"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Skeleton } from "@/components/ui";
import { AuthGuard } from "@/components/layout/guards";
import { useSystemOverview, useSystemDailyChart, useSystemMonthlyChart } from "@/hooks";
import { formatNumber } from "@/lib/utils";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import { format } from "date-fns";

const COLORS = ["hsl(221.2 83.2% 53.3%)", "hsl(0 84.2% 60.2%)"];

export default function AdminAnalyticsPage() {
  return (
    <AuthGuard roles={["admin", "staff"]}>
      <AdminAnalyticsContent />
    </AuthGuard>
  );
}

function AdminAnalyticsContent() {
  // System-wide, not per-user: this screen previously read the caller's own
  // dashboard endpoints and labelled the result "across all users".
  const { data: overview, isLoading } = useSystemOverview();
  const { data: daily } = useSystemDailyChart(30);
  const { data: monthly } = useSystemMonthlyChart(6);

  return (
    <DashboardShell title="System Analytics">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {[
          { label: "Total Requests (30d)", value: isLoading ? null : formatNumber(overview?.usage.total_requests ?? 0) },
          { label: "Error Rate", value: isLoading ? null : `${(100 - (overview?.usage.success_rate ?? 100)).toFixed(1)}%` },
          { label: "Avg Response", value: isLoading ? null : `${overview?.usage.avg_response_ms ?? 0}ms` },
          { label: "Total Users", value: isLoading ? null : formatNumber(overview?.users_total ?? 0) },
          { label: "Active API Keys", value: isLoading ? null : String(overview?.api_keys_active ?? 0) },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="pt-6">
              <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
              {item.value === null ? <Skeleton className="h-7 w-16" /> : (
                <p className="text-2xl font-bold">{item.value}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Daily system volume</CardTitle>
          <CardDescription>Requests and errors across all users, last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          {!daily ? <Skeleton className="h-56 w-full" /> : (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={daily} margin={{ left: -20 }}>
                <defs>
                  {COLORS.map((c, i) => (
                    <linearGradient key={i} id={`admin-g${i}`} x1="0" y1="0" x2="0" y2="1">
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
                <Area type="monotone" dataKey="count" name="Requests" stroke={COLORS[0]} fill="url(#admin-g0)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="errors" name="Errors" stroke={COLORS[1]} fill="url(#admin-g1)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Monthly system volume</CardTitle>
          <CardDescription>Requests across all users</CardDescription>
        </CardHeader>
        <CardContent>
          {!monthly ? <Skeleton className="h-48 w-full" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthly} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="count" name="Requests" fill="hsl(221.2 83.2% 53.3%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="errors" name="Errors" fill="hsl(0 84.2% 60.2%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
