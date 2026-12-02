import { useEffect } from "react";
import "./index.css";
import { reduced, ScrollTrigger } from "./lib/gsap";
import Nav from "./components/Nav";
import PencilTrail from "./components/PencilTrail";
import AutoPlay from "./components/AutoPlay";
import Hero from "./scenes/Hero";
import About from "./scenes/About";
import FiveWords from "./scenes/FiveWords";
import TwoSides from "./scenes/TwoSides";
import Traits from "./scenes/Traits";
import Interests from "./scenes/Interests";
import CampusPlus, { CampusLesson } from "./scenes/CampusPlus";
import ProjectShelf from "./scenes/ProjectShelf";
import Rhythm, { HabitAudit } from "./scenes/Rhythm";
import Swot from "./scenes/Swot";
import Action from "./scenes/Action";
import Wellbeing from "./scenes/Wellbeing";
import Finale from "./scenes/Finale";

interface CinematicPortfolioProps { onReturnToDesktop: () => void; }

export default function CinematicPortfolio({ onReturnToDesktop }: CinematicPortfolioProps) {
  useEffect(() => {
    document.documentElement.classList.toggle("rm", reduced);
    // fonts and late layout can shift trigger positions — re-measure once settled
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    const t = window.setTimeout(refresh, 600);
    return () => {
      window.removeEventListener("load", refresh);
      window.clearTimeout(t);
      document.documentElement.classList.remove("rm");
    };
  }, []);

  return (
    <>
      <a
        href="#ch-1"
        className="fixed left-4 top-4 z-[120] -translate-y-20 bg-amber px-4 py-2 font-mono text-xs uppercase tracking-widest text-ink transition-transform focus:translate-y-0"
      >
        Skip intro
      </a>
      <div className="cinematic-view">
      <main>
        <div id="ch-0"><Hero /></div>
        <div id="ch-1"><About /></div>
        <div id="ch-2"><FiveWords /></div>
        <div id="ch-3">
          <TwoSides />
          <Traits />
        </div>
        <div id="ch-4"><Interests /></div>
        <div id="ch-5">
          <CampusPlus />
          <CampusLesson />
          <ProjectShelf />
        </div>
        <div id="ch-6">
          <Rhythm />
          <HabitAudit />
        </div>
        <div id="ch-7"><Swot /></div>
        <div id="ch-8"><Action /></div>
        <div id="ch-9"><Wellbeing /></div>
        <div id="ch-10"><Finale /></div>
      </main>
      <Nav onReturnToDesktop={onReturnToDesktop} />
      <PencilTrail />
      <AutoPlay />
      <div className="vignette" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      </div>
    </>
  );
}
