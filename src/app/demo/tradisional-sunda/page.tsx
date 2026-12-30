import { TradisionalSunda } from "@/themes/tradisional-sunda";
import { DemoPage, demoMetadata } from "../demo-page";

const name = "Tradisional Sunda";

export const metadata = demoMetadata(name);

export default function Page({
  searchParams,
}: PageProps<"/demo/tradisional-sunda">) {
  return (
    <DemoPage
      Theme={TradisionalSunda}
      slug="tradisional-sunda"
      name={name}
      searchParams={searchParams}
    />
  );
}
