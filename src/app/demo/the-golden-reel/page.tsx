import { TheGoldenReel } from "@/themes/the-golden-reel";
import { DemoPage, demoMetadata } from "../demo-page";

const slug = "the-golden-reel";
const name = "The Golden Reel";

export const generateMetadata = demoMetadata(slug, name);

export default function Page({
  searchParams,
}: PageProps<"/demo/the-golden-reel">) {
  return (
    <DemoPage
      Theme={TheGoldenReel}
      slug={slug}
      name={name}
      searchParams={searchParams}
    />
  );
}
