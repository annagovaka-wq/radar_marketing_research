import { getCards } from "@/lib/radar";
import { Feed } from "./feed";

export const dynamic = "force-dynamic";
export default async function Home() {
  const cards = await getCards();
  return <Feed cards={cards} />;
}
