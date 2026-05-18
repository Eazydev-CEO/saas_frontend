"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Input, Label, Badge, Skeleton } from "@/components/ui";
import { useAPIKeys, useCreateAPIKey, useRevokeAPIKey, useRotateAPIKey } from "@/hooks";
import { formatRelative, cn } from "@/lib/utils";
import { Plus, Copy, RotateCcw, Trash2, Eye, EyeOff, Loader2, Key, AlertTriangle, Check } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createAPIKeySchema, type CreateAPIKeyInput } from "@/lib/validations";
import type { IssuedAPIKey } from "@/types";

export default function APIKeysPage() {
  const { data: keys, isLoading } = useAPIKeys();
  const { mutateAsync: createKey, isPending: creating } = useCreateAPIKey();
  const { mutate: revokeKey, isPending: revoking } = useRevokeAPIKey();
  const { mutateAsync: rotateKey, isPending: rotating } = useRotateAPIKey();

  const [newKey, setNewKey] = useState<IssuedAPIKey | null>(null);
  const [showNewKey, setShowNewKey] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateAPIKeyInput>({
    resolver: zodResolver(createAPIKeySchema),
  });

  const onCreate = async (data: CreateAPIKeyInput) => {
    const issued = await createKey(data.name);
    setNewKey(issued);
    setShowNewKey(true);
    reset();
    toast.success("API key created! Save it now — it won't be shown again.");
  };

  const onCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast.success("Copied to clipboard");
  };

  const onRotate = async (id: string) => {
    const issued = await rotateKey(id);
    setNewKey(issued);
    setShowNewKey(true);
  };

  return (
    <DashboardShell title="API Keys">
      {/* New key alert */}
      {newKey && (
        <div className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">Save your API key</p>
              <p className="text-xs text-muted-foreground mb-3">
                This key will not be shown again. Copy it to a secure location now.
              </p>
              <div className="flex items-center gap-2 bg-card border rounded-md p-2.5">
                <code className="flex-1 text-xs font-mono truncate">
                  {showNewKey ? newKey.key : "sk_live_••••••••••••••••••••••••••••••••"}
                </code>
                <button onClick={() => setShowNewKey(!showNewKey)} className="text-muted-foreground hover:text-foreground">
                  {showNewKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <button onClick={() => onCopy(newKey.key, "new")} className="text-muted-foreground hover:text-foreground">
                  {copiedId === "new" ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button onClick={() => setNewKey(null)} className="text-muted-foreground hover:text-foreground text-xs">✕</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Create form */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Create new key</CardTitle>
            <CardDescription>Give it a descriptive name</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onCreate)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Key name</Label>
                <Input id="name" placeholder="e.g. production-server" {...register("name")} />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={creating}>
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Generate key
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Keys table */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Your API keys</CardTitle>
            <CardDescription>
              {keys?.filter((k) => k.is_active).length ?? 0} active key{(keys?.filter(k => k.is_active).length ?? 0) !== 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 w-full rounded-md" />)}
              </div>
            ) : keys?.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <Key className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No API keys yet</p>
                <p className="text-xs">Create one to authenticate API requests</p>
              </div>
            ) : (
              <div className="space-y-2">
                {keys?.map((key) => (
                  <div key={key.id} className={cn(
                    "rounded-lg border p-4 transition-colors",
                    key.is_active ? "bg-card hover:bg-accent/30" : "bg-muted/30 opacity-60"
                  )}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-sm truncate">{key.name}</p>
                          <Badge variant={key.is_active ? "success" : "secondary"}>
                            {key.is_active ? "active" : "revoked"}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                            {key.prefix}••••
                          </code>
                          <button onClick={() => onCopy(key.prefix, key.id)} className="text-muted-foreground hover:text-foreground">
                            {copiedId === key.id ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                          </button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {key.last_used_at ? `Last used ${formatRelative(key.last_used_at)}` : "Never used"} · Created {formatRelative(key.created_at)}
                        </p>
                      </div>

                      {key.is_active && (
                        <div className="flex items-center gap-1 shrink-0">
                          <Button size="sm" variant="ghost" disabled={rotating}
                            onClick={() => onRotate(key.id)} title="Rotate key">
                            {rotating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />}
                          </Button>
                          {confirmRevoke === key.id ? (
                            <div className="flex items-center gap-1">
                              <Button size="sm" variant="destructive" disabled={revoking}
                                onClick={() => { revokeKey(key.id); setConfirmRevoke(null); }}>
                                {revoking ? <Loader2 className="h-3 w-3 animate-spin" /> : "Revoke"}
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => setConfirmRevoke(null)}>✕</Button>
                            </div>
                          ) : (
                            <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive"
                              onClick={() => setConfirmRevoke(key.id)} title="Revoke key">
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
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
