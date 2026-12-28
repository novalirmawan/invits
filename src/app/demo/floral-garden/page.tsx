import type { Metadata } from "next";
import { FloralGarden } from "@/themes/floral-garden";
import { DemoPage, demoMetadata } from "../demo-page";

// Tema ini belum selesai, jadi belum ada di daftar tema dan mesin pencari.
export const metadata: Metadata = {
  ...demoMetadata("Floral Garden"),
  robots: { index: false },
};

export default function Page({
  searchParams,
}: PageProps<"/demo/minimalis-elegan">) {
  return <DemoPage Theme={FloralGarden} searchParams={searchParams} />;
}
