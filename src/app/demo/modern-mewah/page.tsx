import { ModernMewah } from "@/themes/modern-mewah";
import { DemoPage, demoMetadata } from "../demo-page";

export const metadata = demoMetadata("Modern Mewah");

export default function Page({ searchParams }: PageProps<"/demo/modern-mewah">) {
  return <DemoPage Theme={ModernMewah} searchParams={searchParams} />;
}
