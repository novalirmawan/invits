import { FloralGarden } from "@/themes/floral-garden";
import { PreviewPage, previewMetadata } from "../preview-page";

export const metadata = previewMetadata;

export default function Page(
  props: PageProps<"/dashboard/pratinjau/[id]/floral-garden">,
) {
  return (
    <PreviewPage themeId="floral-garden" Theme={FloralGarden} {...props} />
  );
}
