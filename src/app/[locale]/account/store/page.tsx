import { redirect } from "@/i18n/navigation";
import { routes } from "@/config/routes";

export default function AccountStoreIndexPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  redirect(routes.seller.dashboard() as any);
}
