import { TradisionalSunda } from "@/themes/tradisional-sunda";
import { DemoPage, demoMetadata } from "../demo-page";

const slug = "tradisional-sunda";
const name = "Tradisional Sunda";

export const generateMetadata = demoMetadata(slug, name);

export default function Page({
  searchParams,
}: PageProps<"/demo/tradisional-sunda">) {
  return (
    <DemoPage
      Theme={TradisionalSunda}
      slug={slug}
      name={name}
      searchParams={searchParams}
    />
  );
}
