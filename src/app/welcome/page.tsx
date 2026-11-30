import type { Metadata } from "next";
import CallSection from "@/components/landing/CallSection";
import Closing from "@/components/landing/Closing";
import Faq from "@/components/landing/Faq";
import Features from "@/components/landing/Features";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import LandingNav from "@/components/landing/LandingNav";
import ProofSafety from "@/components/landing/ProofSafety";
import RevealOnScroll from "@/components/landing/RevealOnScroll";
import SwapScroll from "@/components/landing/SwapScroll";
import s from "@/components/landing/Landing.module.css";

export const metadata: Metadata = {
  title: "KODA · Your research, filed by morning",
  description:
    "Keep the quick swipe-and-like loop, but every card teaches you something from new papers, the daily stack ends when you are caught up, and what you like builds your own library and wiki.",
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
        <SwapScroll />
        <HowItWorks />
        <Features />
        <CallSection />
        <ProofSafety />
        <Faq />
      </main>
      <Closing />
      <RevealOnScroll />
    </div>
  );
}
