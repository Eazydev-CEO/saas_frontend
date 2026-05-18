"use client";

import { Sidebar } from "./sidebar";
import { Navbar } from "./navbar";
import { useUIStore } from "@/store/ui.store";
import { cn } from "@/lib/utils";

interface DashboardShellProps {
  children: React.ReactNode;
  title?: string;
}

export function DashboardShell({ children, title }: DashboardShellProps) {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Navbar title={title} />
      <main
        className={cn(
          "pt-16 min-h-screen transition-all duration-300",
          sidebarOpen ? "pl-60" : "pl-16"
        )}
      >
        <div className="p-6 animate-fade-in">{children}</div>
      </main>
    </div>
  );
}
