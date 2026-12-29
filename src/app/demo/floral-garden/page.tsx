import { FloralGarden } from "@/themes/floral-garden";
import { DemoPage, demoMetadata } from "../demo-page";

const name = "Floral Garden";

export const metadata = demoMetadata(name);

export default function Page({
  searchParams,
}: PageProps<"/demo/floral-garden">) {
  return (
    <DemoPage
      Theme={FloralGarden}
      slug="floral-garden"
      name={name}
      searchParams={searchParams}
    />
  );
}
