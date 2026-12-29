import { FloralGarden } from "@/themes/floral-garden";
import { GuestPage, guestMetadata } from "../../guest-page";

export const generateMetadata = guestMetadata;

export default function Page(props: PageProps<"/tamu/floral-garden/[slug]">) {
  return <GuestPage themeId="floral-garden" Theme={FloralGarden} {...props} />;
}
