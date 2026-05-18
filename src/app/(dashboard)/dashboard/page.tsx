"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Skeleton, Badge } from "@/components/ui";
import { useOverview, useDailyChart, useRecentRequests } from "@/hooks";
import { formatNumber, formatRelative, getStatusColor, getMethodColor, getPlanColor, cn } from "@/lib/utils";
import {
  Activity, Key, TrendingUp, Clock, ArrowUp, ArrowDown, Minus,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import { format } from "date-fns";

export default function DashboardPage() {
  const { data: overview, isLoading: overviewLoading } = useOverview();
  const { data: daily } = useDailyChart(14);
  const { data: recent } = useRecentRequests(8);

  const usage = overview?.usage;
  const sub = overview?.subscription;

  const quotaPercent = sub?.current_quota
    ? Math.round(
        (sub.current_quota.requests_used /
          (sub.current_quota.requests_used + Math.max(sub.current_quota.quota_remaining, 0))) *
          100
      )
    : 0;

  return (
    <DashboardShell title="Overview">
      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title="Total Requests"
          value={overviewLoading ? null : formatNumber(usage?.total_requests ?? 0)}
          icon={Activity}
          trend={null}
          sub={`Last ${usage?.window_days ?? 30} days`}
        />
        <StatCard
          title="Success Rate"
          value={overviewLoading ? null : `${usage?.success_rate ?? 100}%`}
          icon={TrendingUp}
          trend={usage?.success_rate !== undefined ? (usage.success_rate >= 99 ? "up" : usage.success_rate >= 95 ? "neutral" : "down") : null}
          sub={`${usage?.error_requests ?? 0} errors`}
        />
        <StatCard
          title="Avg Response"
          value={overviewLoading ? null : `${usage?.avg_response_ms ?? 0}ms`}
          icon={Clock}
          trend={null}
          sub="Response time"
        />
        <StatCard
          title="Active API Keys"
          value={overviewLoading ? null : String(overview?.api_keys_active ?? 0)}
          icon={Key}
          trend={null}
          sub={`Max ${sub?.plan.max_api_keys ?? 1} on ${sub?.plan.name ?? "Free"}`}
        />
      </div>

      {/* Chart + Subscription */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 mb-6">
        {/* Requests chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Request volume (14 days)</CardTitle>
          </CardHeader>
          <CardContent>
            {!daily ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={daily} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="successGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(221.2 83.2% 53.3%)" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="hsl(221.2 83.2% 53.3%)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="errorGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(0 84.2% 60.2%)" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="hsl(0 84.2% 60.2%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v) => format(new Date(v), "MMM d")}
                    tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6 }}
                    labelFormatter={(v) => format(new Date(v), "MMM d, yyyy")}
                  />
                  <Area type="monotone" dataKey="count" name="Requests" stroke="hsl(221.2 83.2% 53.3%)" fill="url(#successGrad)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="errors" name="Errors" stroke="hsl(0 84.2% 60.2%)" fill="url(#errorGrad)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Subscription card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Subscription</CardTitle>
            <CardDescription>Current plan & usage</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {overviewLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-2 w-full" />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className={cn("text-sm font-semibold px-2.5 py-1 rounded-full", getPlanColor(sub?.plan.slug ?? "free"))}>
                    {sub?.plan.name ?? "Free"}
                  </span>
                  <Badge variant={sub?.status === "active" ? "success" : "warning"}>
                    {sub?.status ?? "active"}
                  </Badge>
                </div>

                {sub?.current_quota && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Requests used</span>
                      <span>{formatNumber(sub.current_quota.requests_used)} / {sub.plan.request_quota === 0 ? "∞" : formatNumber(sub.plan.request_quota)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all", quotaPercent > 80 ? "bg-amber-500" : "bg-primary")}
                        style={{ width: `${Math.min(quotaPercent, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">{quotaPercent}% used this period</p>
                  </div>
                )}

                <div className="pt-2 border-t space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rate limit</span>
                    <span>{sub?.plan.rate_limit_per_minute ?? 60}/min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">API keys</span>
                    <span>{overview?.api_keys_active} / {sub?.plan.max_api_keys ?? 1}</span>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent requests */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent requests</CardTitle>
        </CardHeader>
        <CardContent>
          {!recent ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <Activity className="h-8 w-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No requests yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="pb-2 pr-4 text-left text-xs font-medium text-muted-foreground">Method</th>
                    <th className="pb-2 pr-4 text-left text-xs font-medium text-muted-foreground">Path</th>
                    <th className="pb-2 pr-4 text-left text-xs font-medium text-muted-foreground">Status</th>
                    <th className="pb-2 pr-4 text-right text-xs font-medium text-muted-foreground">Latency</th>
                    <th className="pb-2 text-right text-xs font-medium text-muted-foreground">When</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((r, i) => (
                    <tr key={i} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="py-2 pr-4">
                        <span className={cn("text-xs font-mono font-semibold px-2 py-0.5 rounded", getMethodColor(r.method))}>{r.method}</span>
                      </td>
                      <td className="py-2 pr-4 font-mono text-xs text-muted-foreground max-w-[200px] truncate">{r.path}</td>
                      <td className={cn("py-2 pr-4 font-mono text-xs font-semibold", getStatusColor(r.status_code))}>{r.status_code}</td>
                      <td className="py-2 pr-4 text-right text-xs text-muted-foreground">{r.response_ms}ms</td>
                      <td className="py-2 text-right text-xs text-muted-foreground">{formatRelative(r.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}

function StatCard({ title, value, icon: Icon, trend, sub }: {
  title: string; value: string | null; icon: React.ElementType;
  trend: "up" | "down" | "neutral" | null; sub: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm text-muted-foreground">{title}</p>
          <div className="rounded-md p-2 bg-primary/10">
            <Icon className="h-4 w-4 text-primary" />
          </div>
        </div>
        {value === null ? (
          <Skeleton className="h-7 w-24 mb-1" />
        ) : (
          <p className="text-2xl font-bold">{value}</p>
        )}
        <div className="flex items-center gap-1 mt-1">
          {trend === "up" && <ArrowUp className="h-3 w-3 text-emerald-500" />}
          {trend === "down" && <ArrowDown className="h-3 w-3 text-red-500" />}
          {trend === "neutral" && <Minus className="h-3 w-3 text-muted-foreground" />}
          <p className="text-xs text-muted-foreground">{sub}</p>
        </div>
      </CardContent>
    </Card>
  );
}
