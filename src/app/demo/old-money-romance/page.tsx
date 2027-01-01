import { OldMoneyRomance } from "@/themes/old-money-romance";
import { DemoPage, demoMetadata } from "../demo-page";

const slug = "old-money-romance";
const name = "Old Money Romance";

export const generateMetadata = demoMetadata(slug, name);

export default function Page({
  searchParams,
}: PageProps<"/demo/old-money-romance">) {
  return (
    <DemoPage
      Theme={OldMoneyRomance}
      slug={slug}
      name={name}
      searchParams={searchParams}
    />
  );
}
