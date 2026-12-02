import { redirect } from "next/navigation";
import { firstComponentHref } from "@/lib/nav";

/** The site lands on Components (the first custom component). */
export default function Home() {
  redirect(firstComponentHref);
}
