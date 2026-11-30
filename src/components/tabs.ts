import type { IconName } from "./Icon";
import type { Tab } from "./KodaContext";

export const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: "today", label: "Today", icon: "today" },
  { id: "explore", label: "Explore", icon: "explore" },
  { id: "library", label: "Library", icon: "library" },
  { id: "studio", label: "Studio", icon: "studio" },
  { id: "agent", label: "Agent", icon: "agent" },
];
