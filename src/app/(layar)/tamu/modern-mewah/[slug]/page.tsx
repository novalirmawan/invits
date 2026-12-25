import { ModernMewah } from "@/themes/modern-mewah";
import { GuestPage, guestMetadata } from "../../guest-page";

export const generateMetadata = guestMetadata;

export default function Page(props: PageProps<"/tamu/modern-mewah/[slug]">) {
  return <GuestPage themeId="modern-mewah" Theme={ModernMewah} {...props} />;
}
