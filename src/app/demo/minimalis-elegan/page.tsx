import { MinimalisElegan } from "@/themes/minimalis-elegan";
import { DemoPage, demoMetadata } from "../demo-page";

const slug = "minimalis-elegan";
const name = "Minimalis Elegan";

export const generateMetadata = demoMetadata(slug, name);

export default function Page({
  searchParams,
}: PageProps<"/demo/minimalis-elegan">) {
  return (
    <DemoPage
      Theme={MinimalisElegan}
      slug={slug}
      name={name}
      searchParams={searchParams}
    />
  );
}
