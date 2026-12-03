/**
 * @dev-page Dev showcase for UI composite components. Exempt from i18n rule for fixture text.
 */
import { notFound } from "next/navigation";
import { CompositesDemo } from "./composites-demo";

type Props = {
  params: Promise<{ locale: string }>;
};

export const instant = false;

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function CompositesDevPage({ params }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  await params;

  return <CompositesDemo />;
}
