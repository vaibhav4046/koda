import type { Metadata } from "next";
import CallSection from "@/components/landing/CallSection";
import Closing from "@/components/landing/Closing";
import Faq from "@/components/landing/Faq";
import Features from "@/components/landing/Features";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import LandingNav from "@/components/landing/LandingNav";
import ProofSafety from "@/components/landing/ProofSafety";
import s from "@/components/landing/Landing.module.css";

export const metadata: Metadata = {
  title: "KODA · Your research, filed by morning",
  description:
    "An autonomous research agent that sweeps new papers, files them into your Obsidian vault, and answers only from your library with a citation on every sentence.",
};

export default function WelcomePage() {
  return (
    <div id="top" className={s.page}>
      <a className={s.skip} href="#main">
        Skip to content
      </a>
      <LandingNav />
      <main id="main">
        <Hero />
        <HowItWorks />
        <Features />
        <CallSection />
        <ProofSafety />
        <Faq />
      </main>
      <Closing />
    </div>
  );
}
