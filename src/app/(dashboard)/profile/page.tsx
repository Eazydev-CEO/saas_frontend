"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Input, Label, Avatar, AvatarFallback, Skeleton, Badge } from "@/components/ui";
import { useMe, useUpdateProfile, useChangePassword, useSessions, useRevokeSession } from "@/hooks";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, changePasswordSchema, type ProfileInput, type ChangePasswordInput } from "@/lib/validations";
import { formatRelative, formatDateTime } from "@/lib/utils";
import { Loader2, Monitor, Smartphone, Globe, Trash2 } from "lucide-react";
import { useEffect } from "react";

// ─── Profile Page ─────────────────────────────────────────────────────────────

/** Pick an icon for a session from its user agent. Falls back to a globe. */
function deviceIcon(userAgent: string) {
  const ua = userAgent.toLowerCase();
  if (/mobile|android|iphone|ipad|ipod/.test(ua)) return Smartphone;
  if (/windows|macintosh|mac os|linux|x11/.test(ua)) return Monitor;
  return Globe;
}

export default function ProfilePage() {
  const { data: user, isLoading } = useMe();
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  const { mutate: changePassword, isPending: isChangingPassword } = useChangePassword();
  const { data: sessions, isLoading: sessionsLoading } = useSessions();
  const { mutate: revokeSession, isPending: isRevoking } = useRevokeSession();

  const { register, handleSubmit, formState: { errors }, reset } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPasswordForm,
  } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema) });

  useEffect(() => {
    if (user) reset({ first_name: user.first_name, last_name: user.last_name });
  }, [user, reset]);

  const onChangePassword = (data: ChangePasswordInput) =>
    changePassword(
      { current_password: data.current_password, new_password: data.new_password },
      // Clear the fields on success only; on failure the user keeps what they typed.
      { onSuccess: () => resetPasswordForm() },
    );

  const initials = user
    ? `${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`.toUpperCase() || user.email[0].toUpperCase()
    : "?";

  return (
    <DashboardShell title="Profile">
      <div className="max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal information</CardTitle>
            <CardDescription>Update your name and display preferences</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-6">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="text-lg">{initials}</AvatarFallback>
              </Avatar>
              <div>
                {isLoading ? <Skeleton className="h-5 w-32 mb-1" /> : (
                  <p className="font-semibold">{user?.full_name || "—"}</p>
                )}
                {isLoading ? <Skeleton className="h-4 w-48" /> : (
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                )}
                {user?.role && <Badge variant="outline" className="mt-1 text-xs capitalize">{user.role}</Badge>}
              </div>
            </div>

            <form onSubmit={handleSubmit((d) => updateProfile(d))} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="first_name">First name</Label>
                  <Input id="first_name" {...register("first_name")} />
                  {errors.first_name && <p className="text-xs text-destructive">{errors.first_name.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="last_name">Last name</Label>
                  <Input id="last_name" {...register("last_name")} />
                  {errors.last_name && <p className="text-xs text-destructive">{errors.last_name.message}</p>}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input value={user?.email ?? ""} disabled />
                <p className="text-xs text-muted-foreground">Email cannot be changed here.</p>
              </div>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Save changes
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Change password</CardTitle>
            <CardDescription>
              Changing your password signs out your other active sessions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit(onChangePassword)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="current_password">Current password</Label>
                <Input
                  id="current_password"
                  type="password"
                  autoComplete="current-password"
                  {...registerPassword("current_password")}
                />
                {passwordErrors.current_password && (
                  <p className="text-xs text-destructive">{passwordErrors.current_password.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new_password">New password</Label>
                <Input
                  id="new_password"
                  type="password"
                  autoComplete="new-password"
                  {...registerPassword("new_password")}
                />
                {passwordErrors.new_password && (
                  <p className="text-xs text-destructive">{passwordErrors.new_password.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirm_password">Confirm new password</Label>
                <Input
                  id="confirm_password"
                  type="password"
                  autoComplete="new-password"
                  {...registerPassword("confirm_password")}
                />
                {passwordErrors.confirm_password && (
                  <p className="text-xs text-destructive">{passwordErrors.confirm_password.message}</p>
                )}
              </div>
              <Button type="submit" disabled={isChangingPassword}>
                {isChangingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
                Update password
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Active sessions</CardTitle>
            <CardDescription>Devices currently signed in to your account</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {sessionsLoading ? (
              <>
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </>
            ) : !sessions?.length ? (
              <p className="text-sm text-muted-foreground py-2">No active sessions.</p>
            ) : (
              sessions.map((session) => {
                const Icon = deviceIcon(session.user_agent);
                return (
                  <div
                    key={session.id}
                    className="flex items-center justify-between gap-3 py-2 border-b last:border-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-sm truncate">{session.user_agent || "Unknown device"}</p>
                        <p className="text-xs text-muted-foreground">
                          {session.ip_address ?? "Unknown IP"} · active {formatRelative(session.last_seen_at)}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label="Revoke session"
                      disabled={isRevoking}
                      onClick={() => revokeSession(session.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {[
              { label: "Account ID", value: user?.id },
              { label: "Member since", value: user?.created_at ? formatDateTime(user.created_at) : undefined },
              { label: "Last login", value: user?.last_login_at ? formatRelative(user.last_login_at) : "Never" },
              { label: "Email verified", value: user?.is_verified ? "Yes" : "No" },
            ].map((row) => (
              <div key={row.label} className="flex justify-between py-2 border-b last:border-0">
                <span className="text-muted-foreground">{row.label}</span>
                {isLoading ? <Skeleton className="h-4 w-32" /> : (
                  <span className="font-medium font-mono text-xs">{row.value ?? "—"}</span>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
