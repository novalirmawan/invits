import { EtherealBloom } from "@/themes/ethereal-bloom";
import { DemoPage, demoMetadata } from "../demo-page";

const slug = "ethereal-bloom";
const name = "Ethereal Bloom";

export const generateMetadata = demoMetadata(slug, name);

export default function Page({
  searchParams,
}: PageProps<"/demo/ethereal-bloom">) {
  return (
    <DemoPage
      Theme={EtherealBloom}
      slug={slug}
      name={name}
      searchParams={searchParams}
    />
  );
}
