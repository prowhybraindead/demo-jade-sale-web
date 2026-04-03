import AdminSidebar from "@/components/layout/AdminSidebar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | The Jade Narrative Management Suite",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-surface min-h-screen">
      <AdminSidebar />
      <div className="ml-64 min-h-screen">{children}</div>
    </div>
  );
}
