import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { privacyPolicy } from "@/data/legal";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | Invits",
  description: "Data yang disimpan Invits, kegunaannya, dan hak Anda.",
};

export default function PrivacyPage() {
  return <LegalPage document={privacyPolicy} />;
}
