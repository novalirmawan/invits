import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { brandClass } from "@/components/brand/fonts";
import { AppHeader } from "@/components/dashboard/app-header";

export const metadata: Metadata = {
  title: "Admin | Invits",
  robots: { index: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className={`${brandClass} min-h-svh`}>
      <AppHeader
        homeHref="/admin"
        link={{ href: "/dashboard", label: "Undangan Saya" }}
      />
      <main className="mx-auto max-w-3xl px-5 py-8 sm:py-10">
        <Suspense fallback={<div className="mb-7 h-16.5 sm:h-14.5" />}>
          <AdminNav />
        </Suspense>
        {children}
      </main>
    </div>
  );
}
