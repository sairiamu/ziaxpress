import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <h2 className="text-xl font-bold">Page not found in Seller Hub</h2>
      <p className="text-text-muted max-w-sm text-sm">
        The requested seller page could not be found. Please return to your dashboard.
      </p>
      <Button asChild className="bg-action-primary text-on-action-primary">
        <Link href={routes.seller.dashboard()}>Go to Dashboard</Link>
      </Button>
    </div>
  );
}
