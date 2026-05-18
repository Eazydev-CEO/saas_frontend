"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle, Badge, Input, Skeleton, Avatar, AvatarFallback } from "@/components/ui";
import { useUsers } from "@/hooks";
import { AuthGuard } from "@/components/layout/guards";
import { formatRelative, formatDate } from "@/lib/utils";
import { Search, Users } from "lucide-react";

export default function AdminUsersPage() {
  return (
    <AuthGuard roles={["admin", "staff"]}>
      <UsersContent />
    </AuthGuard>
  );
}

function UsersContent() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data, isLoading } = useUsers({ page, page_size: 20 });

  const filtered = data?.results.filter(
    (u) =>
      !search ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.full_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardShell title="User Management">
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {data && (
          <p className="text-sm text-muted-foreground">{data.count} total users</p>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-4 w-4" /> All users
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    {["User", "Role", "Plan", "Status", "Joined", "Last login"].map((h) => (
                      <th key={h} className="pb-3 pr-4 text-left text-xs font-medium text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(filtered ?? []).map((user) => {
                    const initials = `${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`.toUpperCase() || user.email[0].toUpperCase();
                    return (
                      <tr key={user.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="text-[10px]">{initials}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{user.full_name || "—"}</p>
                              <p className="text-xs text-muted-foreground">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <Badge variant="outline" className="text-xs capitalize">{user.role}</Badge>
                        </td>
                        <td className="py-3 pr-4">—</td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-1.5">
                            <div className={`h-1.5 w-1.5 rounded-full ${user.is_active ? "bg-emerald-500" : "bg-red-500"}`} />
                            <span className="text-xs">{user.is_active ? "Active" : "Disabled"}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-xs text-muted-foreground">{formatDate(user.created_at)}</td>
                        <td className="py-3 text-xs text-muted-foreground">{user.last_login_at ? formatRelative(user.last_login_at) : "Never"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {data && data.total_pages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t mt-4">
              <p className="text-xs text-muted-foreground">
                Page {data.current_page} of {data.total_pages}
              </p>
              <div className="flex gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  className="px-3 py-1 rounded-md border text-sm disabled:opacity-50 hover:bg-accent"
                >
                  Previous
                </button>
                <button
                  disabled={page === data.total_pages}
                  onClick={() => setPage(p => p + 1)}
                  className="px-3 py-1 rounded-md border text-sm disabled:opacity-50 hover:bg-accent"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
