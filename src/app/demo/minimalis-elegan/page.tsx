import { MinimalisElegan } from "@/themes/minimalis-elegan";
import { DemoPage, demoMetadata } from "../demo-page";

export const metadata = demoMetadata("Minimalis Elegan");

export default function Page({ searchParams }: PageProps<"/demo/minimalis-elegan">) {
  return <DemoPage Theme={MinimalisElegan} searchParams={searchParams} />;
}
