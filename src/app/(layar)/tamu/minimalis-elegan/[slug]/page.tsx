import { MinimalisElegan } from "@/themes/minimalis-elegan";
import { GuestPage, guestMetadata } from "../../guest-page";

export const generateMetadata = guestMetadata;

export default function Page(props: PageProps<"/tamu/minimalis-elegan/[slug]">) {
  return <GuestPage themeId="minimalis-elegan" Theme={MinimalisElegan} {...props} />;
}
