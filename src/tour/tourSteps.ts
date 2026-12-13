import { profile, projects, socials } from "../data/portfolioData";
import type { AppId } from "../types";

/** The tour drives the real desktop through the same API a visitor would use. */
export interface TourApi {
  openApp: (id: AppId, payload?: Record<string, unknown>) => void;
  closeApp: (id: AppId) => void;
  closeAll: () => void;
}

export interface TourHoverInfo {
  /** Small uppercase label, e.g. "DESKTOP ICON". */
  meta: string;
  /** What the thing is called. */
  label: string;
  /** One line of real information about it. */
  detail: string;
}

export interface TourStep {
  id: string;
  title: string;
  body: string;
  /** CSS selector for the element the cursor visits. */
  target?: string;
  /** Applies a hover state to the target and shows this info beside the cursor. */
  hover?: TourHoverInfo;
  /** Sweeps a text-selection highlight over the target (or over `text` inside it). */
  select?: { text?: string };
  /** Clicks the target after the cursor rests on it. Desktop icons need a double click. */
  click?: "single" | "double";
  /** Text typed into the focused input target, then submitted. */
  type?: string;
  /** Runs before the cursor travels; opens or closes windows. */
  enter?: (api: TourApi) => void;
  /** Large card in the middle of the screen instead of beside a target. */
  centered?: boolean;
  /** Stops auto-advance; the visitor closes the tour themselves. */
  final?: boolean;
  /** How long to rest on the step, in milliseconds. */
  hold?: number;
}

const featured = projects[0];

export const TOUR_STEPS: TourStep[] = [
  {
    id: "intro",
    centered: true,
    title: `Hello — I'm ${profile.name.split(" ")[0]}, and I'll drive.`,
    body: "This isn't a landing page. It's a small Macintosh desk you can open, drag and rearrange. Give me a minute and I'll show you where everything is.",
    enter: (api) => api.closeAll(),
    hold: 5200,
  },
  {
    id: "menu-bar",
    target: '[aria-label="Apple menu"]',
    hover: {
      meta: "MENU BAR",
      label: "The system menu",
      detail: "Wallpapers, keyboard shortcuts, the guestbook, and a conventional quick portfolio.",
    },
    title: "Everything hangs off the menu bar.",
    body: "The Apple menu holds system actions, Special swaps the wallpaper. It behaves like the real thing, so poke at it later.",
  },
  {
    id: "desktop-icons",
    target: '.desktop-icon-grid [aria-label="Open My Projects"]',
    hover: {
      meta: "DESKTOP ICON",
      label: "My Projects",
      detail: "Case studies, screenshots and evidence — one window.",
    },
    title: "The desk holds the actual work.",
    body: "Every icon opens a window. Double-click it, or press Enter once it has focus. Windows can be dragged, stacked and rolled up.",
  },
  {
    id: "open-projects",
    target: '.desktop-icon-grid [aria-label="Open My Projects"]',
    click: "double",
    title: "Let's open one.",
    body: "A real window, not a modal — you can move it wherever you like while we keep talking.",
    hold: 2200,
  },
  {
    id: "projects-title",
    target: '[data-tour="projects-title"]',
    select: {},
    title: "Selected work, 2025–26.",
    body: "That highlight is me pointing at the important bits. Everything under this heading is something I actually built.",
    hold: 4800,
  },
  {
    id: "project-hover",
    target: '[data-tour="project-card"]',
    hover: {
      meta: `PROJECT 01 · ${featured.year}`,
      label: featured.name,
      detail: featured.tagline,
    },
    title: "Rest on something and it introduces itself.",
    body: "Cards, tags, dock icons — hovering tells you what a thing is before you commit to opening it.",
  },
  {
    id: "project-tagline",
    target: '[data-tour="project-tagline"]',
    select: { text: featured.tagline },
    title: "A text-first layer for campus life.",
    body: "Campus+ is what I'm building now: communities, notices, rides, a moderated marketplace. Deliberately calm, deliberately no AI theatre.",
    hold: 5600,
  },
  {
    id: "open-case-study",
    target: '[data-tour="project-card"] button',
    click: "single",
    title: "Then go deeper.",
    body: "Each project opens into a case study: screenshots, what's implemented, what's configured, and what is honestly still only a plan.",
    hold: 4200,
  },
  {
    id: "skills",
    target: '[data-tour="dock-skills"]',
    hover: {
      meta: "DOCK",
      label: "Skills.exe",
      detail: "Boots with a progress bar, then honest 1–10 meters.",
    },
    click: "single",
    enter: (api) => {
      api.closeApp("project-detail");
      api.closeApp("projects");
    },
    title: "The dock keeps the essentials.",
    body: "One click launches a program. Skills.exe boots like it means it — a progress bar, then levels I'd defend in an interview.",
    hold: 3600,
  },
  {
    id: "skills-panel",
    target: '[data-tour="skills-panel"]',
    title: "Levels, not vibes.",
    body: "Tabs switch groups. The meters are my own grading out of ten, not a keyword cloud dressed up as expertise.",
    hold: 4600,
  },
  {
    id: "terminal",
    target: '[data-tour="dock-terminal"]',
    hover: {
      meta: "DOCK",
      label: "Terminal.exe",
      detail: "A working shell: ls, cd, cat, open, ask, neofetch.",
    },
    click: "single",
    title: "And there is a real shell in here.",
    body: "The Terminal reads the same file system as the Finder. There's also an assistant behind `ask` if you'd rather type a question.",
    hold: 4000,
  },
  {
    id: "terminal-type",
    target: '[data-tour="terminal-input"]',
    type: "whoami",
    title: "So I'll ask it something.",
    body: "whoami, projects, open resume, neofetch — the whole portfolio is addressable from the prompt. Try `help` when you're on your own.",
    hold: 5200,
  },
  {
    id: "contact",
    target: '[data-tour="contact-email"]',
    hover: {
      meta: "CONTACT",
      label: "Email",
      detail: socials.email,
    },
    select: { text: socials.email },
    enter: (api) => {
      api.closeApp("skills");
      api.closeApp("terminal");
      api.openApp("contact");
    },
    title: "And when you want to talk, this is the door.",
    body: "Email, GitHub, LinkedIn, or the form below it. The guestbook in My Computer is open too, if you'd rather leave a note.",
    hold: 5600,
  },
  {
    id: "finale",
    centered: true,
    final: true,
    title: "That's the tour.",
    body: "The desk is yours now: open windows, swap wallpapers from the Special menu, or shut it down like it's 1991. Thanks for looking around.",
  },
];
