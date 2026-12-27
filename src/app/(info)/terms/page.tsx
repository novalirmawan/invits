import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { termsOfService } from "@/data/legal";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan | Invits",
  description: "Syarat memakai layanan undangan digital Invits.",
};

export default function TermsPage() {
  return <LegalPage document={termsOfService} />;
}
