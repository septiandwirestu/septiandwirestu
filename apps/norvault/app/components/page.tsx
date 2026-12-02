import { redirect } from "next/navigation";
import { firstComponentHref } from "@/lib/nav";

/** /components lands on the first custom component. */
export default function ComponentsIndex() {
  redirect(firstComponentHref);
}
