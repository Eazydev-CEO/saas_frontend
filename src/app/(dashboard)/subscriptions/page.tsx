"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Badge, Button, Skeleton } from "@/components/ui";
import { usePlans, useMySubscription, useSubscribe, useCancelSubscription } from "@/hooks";
import { formatDate, getPlanColor, cn, formatNumber } from "@/lib/utils";
import { Check, Loader2, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function SubscriptionsPage() {
  const { data: plans, isLoading: plansLoading } = usePlans();
  const { data: sub, isLoading: subLoading } = useMySubscription();
  const { mutate: subscribe, isPending: subscribing } = useSubscribe();
  const { mutate: cancel, isPending: canceling } = useCancelSubscription();
  const [confirmCancel, setConfirmCancel] = useState(false);

  const currentSlug = sub?.plan.slug;

  return (
    <DashboardShell title="Subscription">
      {/* Current subscription */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Current Plan
        </h2>
        {subLoading ? (
          <Skeleton className="h-24 w-full rounded-lg" />
        ) : sub ? (
          <Card className="border-primary/30">
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={cn("px-3 py-1.5 rounded-full text-sm font-semibold", getPlanColor(sub.plan.slug))}>
                    {sub.plan.name}
                  </div>
                  <Badge variant={sub.status === "active" ? "success" : "warning"}>
                    {sub.status}
                  </Badge>
                </div>

                <div className="flex gap-6 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Started</p>
                    <p className="font-medium">{formatDate(sub.started_at)}</p>
                  </div>
                  {sub.expires_at && (
                    <div>
                      <p className="text-muted-foreground text-xs">Renews</p>
                      <p className="font-medium">{formatDate(sub.expires_at)}</p>
                    </div>
                  )}
                  {sub.current_quota && (
                    <div>
                      <p className="text-muted-foreground text-xs">Usage</p>
                      <p className="font-medium">
                        {formatNumber(sub.current_quota.requests_used)} /{" "}
                        {sub.plan.request_quota === 0 ? "∞" : formatNumber(sub.plan.request_quota)}
                      </p>
                    </div>
                  )}
                </div>

                {sub.plan.slug !== "free" && (
                  <div>
                    {confirmCancel ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Are you sure?</span>
                        <Button size="sm" variant="destructive" disabled={canceling} onClick={() => { cancel(); setConfirmCancel(false); }}>
                          {canceling && <Loader2 className="h-3 w-3 animate-spin" />} Yes, cancel
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setConfirmCancel(false)}>
                          No
                        </Button>
                      </div>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => setConfirmCancel(true)}>
                        Cancel plan
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>

      {/* Pricing cards */}
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        Available Plans
      </h2>
      {plansLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-80 rounded-lg" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {plans?.map((plan) => {
            const isCurrent = plan.slug === currentSlug;
            const isPro = plan.slug === "pro";
            return (
              <Card key={plan.id} className={cn("relative transition-all", isPro && "border-primary shadow-md shadow-primary/10", isCurrent && "border-emerald-500/50")}>
                {isPro && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">Most popular</span>
                  </div>
                )}
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className={cn("text-base", getPlanColor(plan.slug))}>{plan.name}</CardTitle>
                    {isCurrent && <Badge variant="success">Current</Badge>}
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="pt-2">
                    <span className="text-3xl font-bold">${plan.price}</span>
                    <span className="text-muted-foreground text-sm">{plan.slug !== "free" ? "/month" : " free"}</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    {[
                      { label: `${plan.request_quota === 0 ? "Unlimited" : formatNumber(plan.request_quota)} requests/mo` },
                      { label: `${plan.rate_limit_per_minute}/min rate limit` },
                      { label: `Up to ${plan.max_api_keys} API key${plan.max_api_keys > 1 ? "s" : ""}` },
                      ...Object.entries(plan.features)
                        .filter(([, v]) => v)
                        .map(([k]) => ({ label: k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) })),
                    ].map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>{f.label}</span>
                      </div>
                    ))}
                  </div>

                  <Button
                    className="w-full"
                    variant={isCurrent ? "outline" : isPro ? "default" : "secondary"}
                    disabled={isCurrent || subscribing}
                    onClick={() => !isCurrent && subscribe(plan.slug)}
                  >
                    {subscribing && <Loader2 className="h-4 w-4 animate-spin" />}
                    {isCurrent ? "Current plan" : plan.slug === "free" ? "Downgrade" : "Upgrade"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
