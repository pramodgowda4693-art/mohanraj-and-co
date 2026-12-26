import { authorized, withStorage } from "../../lib/db";
import Console from "./console";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Administration | Mohanraj & Co.",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  return <Console signed={await withStorage(authorized).catch(() => false)} />;
}
