import { TheBurgundyHeirloom } from "@/themes/the-burgundy-heirloom";
import { DemoPage, demoMetadata } from "../demo-page";

const slug = "the-burgundy-heirloom";
const name = "The Burgundy Heirloom";

export const generateMetadata = demoMetadata(slug, name);

export default function Page({
  searchParams,
}: PageProps<"/demo/the-burgundy-heirloom">) {
  return (
    <DemoPage
      Theme={TheBurgundyHeirloom}
      slug={slug}
      name={name}
      searchParams={searchParams}
    />
  );
}
