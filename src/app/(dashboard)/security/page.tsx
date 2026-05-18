"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Input, Label, Badge } from "@/components/ui";
import { useChangePassword, useSessions, useRevokeSession } from "@/hooks";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { changePasswordSchema, type ChangePasswordInput } from "@/lib/validations";
import { formatRelative, formatDateTime } from "@/lib/utils";
import { Loader2, Monitor, Trash2, Shield } from "lucide-react";

export default function SecurityPage() {
  const { mutate: changePassword, isPending } = useChangePassword();
  const { data: sessions } = useSessions();
  const { mutate: revokeSession, isPending: revoking } = useRevokeSession();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting }, setError } =
    useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema) });

  const onSubmit = async (data: ChangePasswordInput) => {
    changePassword(
      { current_password: data.current_password, new_password: data.new_password },
      {
        onSuccess: () => reset(),
        onError: (e: unknown) => {
          const err = e as { message?: string };
          setError("current_password", { message: err?.message ?? "Incorrect password." });
        },
      }
    );
  };

  return (
    <DashboardShell title="Security">
      <div className="max-w-2xl space-y-6">
        {/* Change password */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">Change password</CardTitle>
            </div>
            <CardDescription>Choose a strong password (10+ chars, letter, digit & symbol)</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="current_password">Current password</Label>
                <Input id="current_password" type="password" {...register("current_password")} />
                {errors.current_password && (
                  <p className="text-xs text-destructive">{errors.current_password.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new_password">New password</Label>
                <Input id="new_password" type="password" {...register("new_password")} />
                {errors.new_password && (
                  <p className="text-xs text-destructive">{errors.new_password.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirm_password">Confirm new password</Label>
                <Input id="confirm_password" type="password" {...register("confirm_password")} />
                {errors.confirm_password && (
                  <p className="text-xs text-destructive">{errors.confirm_password.message}</p>
                )}
              </div>
              <Button type="submit" disabled={isPending || isSubmitting}>
                {(isPending || isSubmitting) && <Loader2 className="h-4 w-4 animate-spin" />}
                Update password
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Active sessions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Active sessions</CardTitle>
            <CardDescription>Devices and locations where you&apos;re signed in</CardDescription>
          </CardHeader>
          <CardContent>
            {!sessions || sessions.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No active sessions found.</p>
            ) : (
              <div className="space-y-3">
                {sessions.map((session) => (
                  <div key={session.id} className="flex items-start justify-between gap-3 rounded-lg border p-4">
                    <div className="flex items-start gap-3">
                      <Monitor className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium truncate max-w-xs">{session.user_agent || "Unknown device"}</p>
                        <p className="text-xs text-muted-foreground">
                          {session.ip_address ?? "Unknown IP"} · Last seen {formatRelative(session.last_seen_at)}
                        </p>
                        <p className="text-xs text-muted-foreground">Started {formatDateTime(session.created_at)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={session.is_active ? "success" : "secondary"}>
                        {session.is_active ? "active" : "revoked"}
                      </Badge>
                      {session.is_active && (
                        <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive"
                          disabled={revoking} onClick={() => revokeSession(session.id)}>
                          {revoking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
