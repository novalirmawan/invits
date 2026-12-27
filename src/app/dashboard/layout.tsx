import { brandClass } from "@/components/brand/fonts";
import { AppHeader } from "@/components/dashboard/app-header";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className={`${brandClass} min-h-svh`}>
      <AppHeader homeHref="/dashboard" />
      <main className="mx-auto max-w-5xl px-5 py-8 sm:py-10">{children}</main>
    </div>
  );
}
