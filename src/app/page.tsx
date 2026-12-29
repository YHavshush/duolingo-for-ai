import { HomeScreen } from "@/components/HomeScreen";
import { Landing } from "./kort/Landing";

export default function Home() {
  return <HomeScreen landing={<Landing />} />;
}
