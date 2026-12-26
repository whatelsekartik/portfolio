"use client";
import { lazy, Suspense } from "react";
import type { WindowInstance } from "../types";
import AboutApp from "./AboutApp";

// Only About opens on load, so every other app is split into its own chunk
// and downloaded the first time it's opened.
const TerminalApp = lazy(() => import("./TerminalApp"));
const FinderApp = lazy(() => import("./FinderApp"));
const TextFileApp = lazy(() => import("./TextFileApp"));
const ProjectsApp = lazy(() => import("./ProjectsApp"));
const ProjectDetailApp = lazy(() => import("./ProjectDetailApp"));
const ContributionsApp = lazy(() => import("./ContributionsApp"));
const EducationApp = lazy(() => import("./EducationApp"));
const AchievementsApp = lazy(() => import("./AchievementsApp"));
const ExperienceApp = lazy(() => import("./ExperienceApp"));
const TrashApp = lazy(() => import("./TrashApp"));
const MailApp = lazy(() => import("./MailApp"));
const GuestbookApp = lazy(() => import("./GuestbookApp"));
const AskApp = lazy(() => import("./AskApp"));
const ResumeApp = lazy(() => import("./ResumeApp"));

function content(win: WindowInstance) {
  switch (win.appId) {
    case "about":
      return <AboutApp />;
    case "terminal":
      return <TerminalApp windowId={win.id} />;
    case "finder":
      return <FinderApp windowId={win.id} />;
    case "textfile":
      return <TextFileApp text={String(win.payload?.text ?? "")} />;
    case "projects":
      return <ProjectsApp />;
    case "project-detail":
      return <ProjectDetailApp payload={win.payload} />;
    case "contributions":
      return <ContributionsApp />;
    case "education":
      return <EducationApp />;
    case "achievements":
      return <AchievementsApp />;
    case "experience":
      return <ExperienceApp />;
    case "trash":
      return <TrashApp />;
    case "mail":
      return <MailApp />;
    case "guestbook":
      return <GuestbookApp />;
    case "ask":
      return <AskApp />;
    case "resume":
      return <ResumeApp />;
    default:
      return <div className="p-4">Nothing here yet.</div>;
  }
}

export function renderAppContent(win: WindowInstance) {
  return (
    <Suspense fallback={<div className="p-4 text-[14px] text-black/60">Loading…</div>}>{content(win)}</Suspense>
  );
}
