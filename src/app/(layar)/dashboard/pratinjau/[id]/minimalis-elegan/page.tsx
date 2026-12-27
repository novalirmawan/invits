import { MinimalisElegan } from "@/themes/minimalis-elegan";
import { PreviewPage, previewMetadata } from "../preview-page";

export const metadata = previewMetadata;

export default function Page(
  props: PageProps<"/dashboard/pratinjau/[id]/minimalis-elegan">,
) {
  return (
    <PreviewPage
      themeId="minimalis-elegan"
      Theme={MinimalisElegan}
      {...props}
    />
  );
}
