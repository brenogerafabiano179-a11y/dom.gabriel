import { ShowcasePage } from "@/components/ShowcasePage";
import { getSeed } from "@/lib/catalog";

export default function Home() {
  return <ShowcasePage initial={getSeed()} />;
}
