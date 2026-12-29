import { FloralGarden } from "@/themes/floral-garden";
import { DemoPage, demoMetadata } from "../demo-page";

export const metadata = demoMetadata("Floral Garden");

export default function Page({
  searchParams,
}: PageProps<"/demo/floral-garden">) {
  return <DemoPage Theme={FloralGarden} searchParams={searchParams} />;
}
