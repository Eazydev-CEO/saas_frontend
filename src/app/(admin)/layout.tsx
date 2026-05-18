import { AuthGuard } from "@/components/layout/guards";
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard roles={["admin", "staff"]}>{children}</AuthGuard>;
}
