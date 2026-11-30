import type { IconName } from "./Icon";
import type { Tab } from "./KodaContext";

/** Segmented top navigation. Agent lives as an icon button with a live dot; Today is the Home header strip. */
export const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: "home", label: "All", icon: "cube" },
  { id: "notebooks", label: "My notebooks", icon: "doc" },
  { id: "explore", label: "Discover", icon: "explore" },
  { id: "library", label: "Collections", icon: "library" },
];

/** Mobile tab bar: the four sections plus the agent monitor. */
export const MOBILE_TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: "home", label: "Home", icon: "cube" },
  { id: "explore", label: "Discover", icon: "explore" },
  { id: "library", label: "Collections", icon: "library" },
  { id: "agent", label: "Agent", icon: "agent" },
];
