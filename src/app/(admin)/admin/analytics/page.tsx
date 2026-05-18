"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Skeleton } from "@/components/ui";
import { AuthGuard } from "@/components/layout/guards";
import { useOverview, useDailyChart, useMonthlyChart } from "@/hooks";
import { formatNumber } from "@/lib/utils";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

export default function AdminAnalyticsPage() {
  return (
    <AuthGuard roles={["admin", "staff"]}>
      <AdminAnalyticsContent />
    </AuthGuard>
  );
}

function AdminAnalyticsContent() {
  const { data: overview, isLoading } = useOverview();
  const { data: daily } = useDailyChart(30);
  const { data: monthly } = useMonthlyChart(6);

  return (
    <DashboardShell title="System Analytics">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Requests (30d)", value: isLoading ? null : formatNumber(overview?.usage.total_requests ?? 0) },
          { label: "Error Rate", value: isLoading ? null : `${(100 - (overview?.usage.success_rate ?? 100)).toFixed(1)}%` },
          { label: "Avg Response", value: isLoading ? null : `${overview?.usage.avg_response_ms ?? 0}ms` },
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
