"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle, Badge, Skeleton } from "@/components/ui";
import { AuthGuard } from "@/components/layout/guards";
import { usePlans } from "@/hooks";
import { formatNumber, getPlanColor, cn } from "@/lib/utils";
import { CreditCard } from "lucide-react";

export default function AdminSubscriptionsPage() {
  return (
    <AuthGuard roles={["admin", "staff"]}>
      <AdminSubscriptionsContent />
    </AuthGuard>
  );
}

function AdminSubscriptionsContent() {
  const { data: plans, isLoading } = usePlans();

  return (
    <DashboardShell title="Subscription Management">
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
        Available Plans
      </h2>
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-48 rounded-lg" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans?.map((plan) => (
            <Card key={plan.id}>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className={cn("text-sm font-semibold px-2.5 py-1 rounded-full", getPlanColor(plan.slug))}>
                    {plan.name}
                  </span>
                  <Badge variant={plan.is_active ? "success" : "secondary"}>
                    {plan.is_active ? "active" : "inactive"}
                  </Badge>
                </div>
                <div>
                  <p className="text-2xl font-bold">${plan.price}</p>
                  <p className="text-xs text-muted-foreground">per month</p>
                </div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Requests/mo</span>
                    <span>{plan.request_quota === 0 ? "Unlimited" : formatNumber(plan.request_quota)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rate limit</span>
                    <span>{plan.rate_limit_per_minute}/min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max API keys</span>
                    <span>{plan.max_api_keys}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration</span>
                    <span>{plan.duration_days === 0 ? "Perpetual" : `${plan.duration_days} days`}</span>
                  </div>
                </div>
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground mb-1.5">Features</p>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(plan.features)
                      .filter(([, v]) => v)
                      .map(([k]) => (
                        <span key={k} className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                          {k.replace(/_/g, " ")}
                        </span>
                      ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-8 rounded-lg border border-dashed p-8 text-center text-muted-foreground">
        <CreditCard className="h-8 w-8 mx-auto mb-3 opacity-40" />
        <p className="text-sm">Subscription assignments and billing management</p>
        <p className="text-xs mt-1">Connect Stripe or a payment processor to enable full billing management here.</p>
      </div>
    </DashboardShell>
  );
}
