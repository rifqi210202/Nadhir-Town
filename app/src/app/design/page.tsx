import { notFound } from "next/navigation";
import { Gallery } from "./gallery";

// Component gallery. Hidden in production builds unless SHOW_DESIGN=1.
export default function Page() {
  if (process.env.NODE_ENV === "production" && !process.env.SHOW_DESIGN) notFound();
  return <Gallery />;
}
