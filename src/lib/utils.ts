import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | null | undefined): string {
  if (!date) return "Never";
  return format(new Date(date), "MMM d, yyyy");
}

export function formatDateTime(date: string | null | undefined): string {
  if (!date) return "Never";
  return format(new Date(date), "MMM d, yyyy 'at' h:mm a");
}

export function formatRelative(date: string | null | undefined): string {
  if (!date) return "Never";
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function getStatusColor(status: number): string {
  if (status < 300) return "text-emerald-500";
  if (status < 400) return "text-blue-500";
  if (status < 500) return "text-amber-500";
  return "text-red-500";
}

export function getMethodColor(method: string): string {
  const colors: Record<string, string> = {
    GET: "text-emerald-500 bg-emerald-500/10",
    POST: "text-blue-500 bg-blue-500/10",
    PUT: "text-amber-500 bg-amber-500/10",
    PATCH: "text-purple-500 bg-purple-500/10",
    DELETE: "text-red-500 bg-red-500/10",
  };
  return colors[method] ?? "text-muted-foreground bg-muted";
}

export function getPlanColor(slug: string): string {
  const colors: Record<string, string> = {
    free: "text-slate-500 bg-slate-500/10",
    pro: "text-blue-500 bg-blue-500/10",
    enterprise: "text-purple-500 bg-purple-500/10",
  };
  return colors[slug] ?? "text-muted-foreground bg-muted";
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export function truncate(str: string, n: number): string {
  return str.length > n ? `${str.slice(0, n)}…` : str;
}
