import { TheEmeraldPalace } from "@/themes/the-emerald-palace";
import { DemoPage, demoMetadata } from "../demo-page";

const slug = "the-emerald-palace";
const name = "The Emerald Palace";

export const generateMetadata = demoMetadata(slug, name);

export default function Page({
  searchParams,
}: PageProps<"/demo/the-emerald-palace">) {
  return (
    <DemoPage
      Theme={TheEmeraldPalace}
      slug={slug}
      name={name}
      searchParams={searchParams}
    />
  );
}
