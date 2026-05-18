"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui";
import { useTheme } from "next-themes";
import { Moon, Sun, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";

const themes = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <DashboardShell title="Settings">
      <div className="max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Appearance</CardTitle>
            <CardDescription>Choose your interface theme</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {themes.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setTheme(value)}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors hover:bg-accent",
                    theme === value && "border-primary bg-primary/5"
                  )}
                >
                  <Icon className={cn("h-5 w-5", theme === value ? "text-primary" : "text-muted-foreground")} />
                  <span className={cn("text-sm font-medium", theme === value ? "text-primary" : "text-muted-foreground")}>
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">API</CardTitle>
            <CardDescription>Backend connection settings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">API URL</span>
                <code className="font-mono text-xs">{process.env.NEXT_PUBLIC_API_URL}</code>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Docs</span>
                <a href={`${process.env.NEXT_PUBLIC_API_URL?.replace("/api/v1", "")}/api/docs/`}
                  target="_blank" rel="noopener noreferrer"
                  className="text-primary text-xs hover:underline">
                  Open Swagger UI ↗
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
