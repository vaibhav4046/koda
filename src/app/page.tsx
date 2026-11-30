"use client";

import AppShell from "@/components/AppShell";
import { KodaProvider } from "@/components/KodaContext";

export default function Page() {
  return (
    <KodaProvider>
      <AppShell />
    </KodaProvider>
  );
}
