import { ModernMewah } from "@/themes/modern-mewah";
import { DemoPage, demoMetadata } from "../demo-page";

const slug = "modern-mewah";
const name = "Modern Mewah";

export const generateMetadata = demoMetadata(slug, name);

export default function Page({
  searchParams,
}: PageProps<"/demo/modern-mewah">) {
  return (
    <DemoPage
      Theme={ModernMewah}
      slug={slug}
      name={name}
      searchParams={searchParams}
    />
  );
}
