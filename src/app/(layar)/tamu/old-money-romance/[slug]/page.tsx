import { OldMoneyRomance } from "@/themes/old-money-romance";
import { GuestPage, guestMetadata } from "../../guest-page";

export const generateMetadata = guestMetadata;

export default function Page(
  props: PageProps<"/tamu/old-money-romance/[slug]">,
) {
  return (
    <GuestPage themeId="old-money-romance" Theme={OldMoneyRomance} {...props} />
  );
}
