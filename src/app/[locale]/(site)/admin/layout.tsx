import { AdminNav } from "@/components/admin/admin-nav";

// El permiso lo comprueba cada página: ver `requireUser`.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdminNav />
      {children}
    </>
  );
}
