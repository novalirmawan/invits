import { MinimalisElegan } from "@/themes/minimalis-elegan";
import { DemoPage, demoMetadata } from "../demo-page";

const name = "Minimalis Elegan";

export const metadata = demoMetadata(name);

export default function Page({
  searchParams,
}: PageProps<"/demo/minimalis-elegan">) {
  return (
    <DemoPage
      Theme={MinimalisElegan}
      slug="minimalis-elegan"
      name={name}
      searchParams={searchParams}
    />
  );
}
