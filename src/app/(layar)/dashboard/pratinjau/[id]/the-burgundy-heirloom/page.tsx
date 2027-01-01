import { TheBurgundyHeirloom } from "@/themes/the-burgundy-heirloom";
import { PreviewPage, previewMetadata } from "../preview-page";

export const metadata = previewMetadata;

export default function Page(
  props: PageProps<"/dashboard/pratinjau/[id]/the-burgundy-heirloom">,
) {
  return (
    <PreviewPage
      themeId="the-burgundy-heirloom"
      Theme={TheBurgundyHeirloom}
      {...props}
    />
  );
}
