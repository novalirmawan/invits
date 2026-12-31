import { FloralGarden } from "@/themes/floral-garden";
import { DemoPage, demoMetadata } from "../demo-page";

const slug = "floral-garden";
const name = "Floral Garden";

export const generateMetadata = demoMetadata(slug, name);

export default function Page({
  searchParams,
}: PageProps<"/demo/floral-garden">) {
  return (
    <DemoPage
      Theme={FloralGarden}
      slug={slug}
      name={name}
      searchParams={searchParams}
    />
  );
}
