import { redirect } from "next/navigation";

export default function LegacyCookiesRedirect() {
  redirect("/cookie-policy");
}
