// @vitest-environment jsdom
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { gsap } from "gsap";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Desktop from "../src/components/Desktop";
import RecruiterPortfolio from "../src/components/RecruiterPortfolio";
import { APPS } from "../src/apps/appDefs";
import { FileIcon } from "../src/components/Icons";
import ProjectDetailApp from "../src/apps/ProjectDetailApp";
import { SystemProvider } from "../src/context/SystemContext";
import { ToastProvider } from "../src/context/ToastContext";
import { WindowManagerProvider } from "../src/context/WindowManagerContext";
import { CERTIFICATE_DETAILS, selectCertificates } from "../src/data/certificates";

function renderDesktop(onOpenRecruiterView = vi.fn()) {
  return render(<StrictMode><ToastProvider><SystemProvider><WindowManagerProvider>
    <Desktop ready onOpenRecruiterView={onOpenRecruiterView} />
  </WindowManagerProvider></SystemProvider></ToastProvider></StrictMode>);
}

beforeEach(() => {
  localStorage.clear();
  history.replaceState({}, "", "/");
  Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: 1024 });
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes("pointer: coarse") && window.innerWidth < 640,
    media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(),
  }));
  window.requestAnimationFrame = (callback) => window.setTimeout(() => callback(Date.now()), 0);
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});
afterEach(() => {
  cleanup();
  // Drop any in-flight entrance tweens and stop GSAP's ticker so no callback
  // fires after jsdom tears the test window down.
  gsap.globalTimeline.clear();
  gsap.ticker.sleep();
  vi.restoreAllMocks();
});

describe("desktop icons", () => {
  it("gives Education its own graduation icon and exposes animated SVG parts", () => {
    expect(APPS.education.icon).toBe("education");
    expect(APPS.contributions.icon).toBe("globe");
    const { container } = render(<><FileIcon kind={APPS.education.icon} /><FileIcon kind="trash" /><FileIcon kind="folder" /><FileIcon kind="phone" /></>);
    expect(container.querySelector("svg.icon-education .icon-education-cap")).toBeTruthy();
    expect(container.querySelector("svg.icon-trash .icon-trash-lid")).toBeTruthy();
    expect(container.querySelector("svg.icon-trash .icon-trash-paper")).toBeTruthy();
    expect(container.querySelector("svg.icon-folder .icon-folder-front")).toBeTruthy();
    expect(container.querySelector("svg.icon-folder .icon-folder-pages")).toBeTruthy();
    expect(container.querySelector("svg.icon-phone .icon-phone-receiver")).toBeTruthy();
  });
});

describe("desktop welcome and navigation", () => {
  it("shows a first-visit guide, opens a shortcut, and persists dismissal", async () => {
    const user = userEvent.setup();
    const view = renderDesktop();
    const welcome = screen.getByRole("dialog", { name: /Hey, I'm Kartik/ });
    expect(within(welcome).getByText("Interactive desktop")).toBeTruthy();
    expect(within(welcome).getByText("Quick portfolio")).toBeTruthy();
    expect(within(welcome).queryByText("Motion view")).toBeNull();
    await user.click(within(welcome).getByRole("button", { name: /Projects/ }));
    expect(screen.queryByRole("dialog", { name: /Hey, I'm Kartik/ })).toBeNull();
    expect(localStorage.getItem("mac-portfolio-welcome-seen-v1")).toBe("1");
    expect(await screen.findByRole("button", { name: "Roll up My Projects" })).toBeTruthy();
    view.unmount();
    renderDesktop();
    expect(screen.queryByRole("dialog", { name: /Hey, I'm Kartik/ })).toBeNull();
  });

  it("keeps Quick portfolio available from the guide and Apple menu", async () => {
    const user = userEvent.setup();
    const openQuick = vi.fn();
    renderDesktop(openQuick);
    await user.click(within(screen.getByRole("dialog", { name: /Hey, I'm Kartik/ })).getByRole("button", { name: /Quick portfolio/ }));
    expect(openQuick).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "Apple menu" }));
    expect(screen.queryByRole("menuitem", { name: /motion view/i })).toBeNull();
    await user.click(screen.getByRole("menuitem", { name: /Quick portfolio/ }));
    expect(openQuick).toHaveBeenCalledTimes(2);
  });

  it("can return from Quick portfolio to the interactive desktop", async () => {
    const user = userEvent.setup();
    const onReturn = vi.fn();
    render(<RecruiterPortfolio onReturnToDesktop={onReturn} />);
    expect(screen.queryByRole("link", { name: /motion view/i })).toBeNull();
    await user.click(screen.getAllByRole("button", { name: /Interactive desktop/ })[0]);
    expect(onReturn).toHaveBeenCalledOnce();
  });

  it("does not interrupt a direct app link and can reopen the guide", async () => {
    const user = userEvent.setup();
    history.replaceState({}, "", "/#/app/contact");
    renderDesktop();
    expect(screen.queryByRole("dialog", { name: /Hey, I'm Kartik/ })).toBeNull();
    expect(await screen.findByRole("button", { name: "Close Contact Me" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Apple menu" }));
    await user.click(screen.getByRole("menuitem", { name: /Welcome & choose a view/ }));
    expect(screen.getByRole("dialog", { name: /Hey, I'm Kartik/ })).toBeTruthy();
  });

  it("gives a deep link priority over a saved active window in Strict Mode", async () => {
    localStorage.setItem("mac-portfolio-workspace-v1", JSON.stringify({ version: 1, activeWindowId: "win-1", windows: [{
      id: "win-1", appId: "projects", title: "My Projects", rect: { x: 30, y: 40, width: 480, height: 360 },
      zIndex: 10, isMinimized: false, isMaximized: false, minWidth: 260, minHeight: 180,
    }] }));
    history.replaceState({}, "", "/#/app/contact");
    renderDesktop();
    const contact = await screen.findByRole("dialog", { name: "Contact Me" });
    await waitFor(() => expect(contact.className).toContain("is-active"));
    expect(location.hash).toBe("#/app/contact");
    expect(screen.queryByRole("dialog", { name: /Hey, I'm Kartik/ })).toBeNull();
  });

  it("restores a rolled-up window from the Windows menu and focuses it", async () => {
    const user = userEvent.setup();
    renderDesktop();
    await user.click(within(screen.getByRole("dialog", { name: /Hey, I'm Kartik/ })).getByRole("button", { name: /Contact/ }));
    await user.click(await screen.findByRole("button", { name: "Roll up Contact Me" }));
    await user.click(screen.getByRole("button", { name: "Windows" }));
    await user.click(screen.getByRole("menuitem", { name: /Contact Me \(rolled up\)/ }));
    expect(await screen.findByRole("button", { name: "Roll up Contact Me" })).toBeTruthy();
    await waitFor(() => expect(document.activeElement?.getAttribute("data-window-id")).toBeTruthy());
  });

  it("offers other mobile apps in My Computer and opens them with the keyboard", async () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: 390 });
    const user = userEvent.setup();
    renderDesktop();
    await user.click(screen.getByRole("button", { name: "Close welcome guide" }));
    const apps = screen.getByRole("group", { name: "Desktop applications" });
    expect(within(apps).getByRole("button", { name: "Open Achievements" }).parentElement?.className).toContain("max-sm:hidden");
    fireEvent.keyDown(within(apps).getByRole("button", { name: "Open My Computer" }), { key: " " });
    const finder = await screen.findByRole("dialog", { name: "Macintosh HD" });
    expect(await within(finder).findByRole("button", { name: "Open Achievements" })).toBeTruthy();
    expect(within(finder).getByRole("button", { name: "Open Proof of Work" })).toBeTruthy();
    expect(within(finder).getByRole("button", { name: "Open Terminal.exe" })).toBeTruthy();
    fireEvent.keyDown(within(finder).getByRole("button", { name: "Open Achievements" }), { key: "Enter" });
    expect(await screen.findByRole("heading", { name: /Proof,.*framed/ })).toBeTruthy();
  });
});

describe("certificate wall", () => {
  it("filters and sorts the verified metadata without changing its input", () => {
    const items = Object.entries(CERTIFICATE_DETAILS).map(([filename, details]) => ({
      filename, category: details.category ?? "uncategorized" as const, sortDate: details.sortDate,
    }));
    expect(selectCertificates(items, "events", "newest")).toHaveLength(12);
    expect(selectCertificates(items, "workshops", "newest")).toHaveLength(1);
    expect(selectCertificates(items, "achievements", "newest").map((item) => item.filename)).toEqual(["certificate15.webp", "certificate6.webp"]);
    expect(selectCertificates(items, "all", "newest")[0].filename).toBe("certificate13.webp");
    expect(selectCertificates(items, "all", "archive")[0].filename).toBe("certificate1.webp");
    expect(items[0].filename).toBe("certificate1.webp");
    expect(CERTIFICATE_DETAILS["certificate7.webp"].outcome).toBe("Participation");
    expect(CERTIFICATE_DETAILS["certificate6.webp"].outcome).toBe("Top 50");
    expect(CERTIFICATE_DETAILS["certificate10.webp"]).toMatchObject({ category: "events", outcome: "Participation" });
    expect(CERTIFICATE_DETAILS["certificate10.webp"].sortDate).toBeUndefined();
    expect(CERTIFICATE_DETAILS["certificate11.webp"]).toMatchObject({ title: "Codex 48 · National-Level Hackathon", issuer: "WeCodeCoders", category: "events", outcome: "Participation" });
    expect(CERTIFICATE_DETAILS["certificate11.webp"].sortDate).toBeUndefined();
    expect(CERTIFICATE_DETAILS["certificate12.webp"]).toMatchObject({ title: "Affecio Hacks '26", issuer: "Affecio", category: "events", outcome: "Participation" });
    expect(CERTIFICATE_DETAILS["certificate12.webp"].sortDate).toBeUndefined();
    expect(CERTIFICATE_DETAILS["certificate13.webp"]).toMatchObject({ title: "Orbix · 48-Hour Global Open Innovation Hackathon", issuer: "Makers Need More", date: "21–23 Nov 2026", sortDate: "2026-11-23", category: "events", outcome: "Participation" });
    expect(CERTIFICATE_DETAILS["certificate14.webp"]).toMatchObject({ title: "CodeHack India · National-Level Hackathon", issuer: "WeCodeCoders", category: "events", outcome: "Participation" });
    expect(CERTIFICATE_DETAILS["certificate14.webp"].sortDate).toBeUndefined();
    expect(CERTIFICATE_DETAILS["certificate15.webp"]).toMatchObject({ title: "Orbix · 48-Hour Global Open Innovation Hackathon", issuer: "Makers Need More", date: "21–23 Nov 2026", sortDate: "2026-11-23", category: "achievements", outcome: "Finalist · 9th place" });
    expect(selectCertificates(items, "all", "newest").slice(-4).map((item) => item.filename)).toEqual(["certificate10.webp", "certificate11.webp", "certificate12.webp", "certificate14.webp"]);
  });

  it("changes the displayed results and order with accessible controls", async () => {
    const user = userEvent.setup();
    renderDesktop();
    await user.click(screen.getByRole("button", { name: "Close welcome guide" }));
    await user.click(within(screen.getByRole("navigation", { name: "Quick launch" })).getByRole("button", { name: "Open Achievements" }));
    await screen.findByRole("heading", { name: /Proof,.*framed/ });
    await user.click(screen.getByRole("button", { name: "Achievements", exact: true }));
    expect(screen.getByText("Showing 2 of 15")).toBeTruthy();
    expect(screen.getByText("Top 50", { exact: true })).toBeTruthy();
    expect(screen.getByText("Finalist · 9th place", { exact: true })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "View Orbix · 48-Hour Global Open Innovation Hackathon full size" }));
    const orbixAward = screen.getByRole("dialog", { name: "Orbix · 48-Hour Global Open Innovation Hackathon" });
    expect(within(orbixAward).getByText("Finalist · 9th place · Makers Need More · 21–23 Nov 2026")).toBeTruthy();
    await user.click(within(orbixAward).getByRole("button", { name: "Close certificate preview" }));
    await user.click(screen.getByRole("button", { name: "View Code Variant · Top 50 Achievers full size" }));
    const codeVariant = screen.getByRole("dialog", { name: "Code Variant · Top 50 Achievers" });
    const fullImage = within(codeVariant).getByRole("img", { name: /full-size certificate/i });
    expect(within(codeVariant).getByRole("link", { name: /Open image at full resolution/ }).getAttribute("href")).toBe(fullImage.getAttribute("src"));
    await user.click(within(codeVariant).getByRole("button", { name: "Close certificate preview" }));
    await user.click(screen.getByRole("button", { name: "Events", exact: true }));
    expect(screen.getByText("Showing 12 of 15")).toBeTruthy();
    expect(screen.getByText("Code star 30 · National-Level Hackathon")).toBeTruthy();
    expect(screen.getByText("Codex 48 · National-Level Hackathon")).toBeTruthy();
    expect(screen.getByText("Affecio Hacks '26")).toBeTruthy();
    expect(screen.getByText("Orbix · 48-Hour Global Open Innovation Hackathon")).toBeTruthy();
    expect(screen.getByText("CodeHack India · National-Level Hackathon")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "View Affecio Hacks '26 full size" }));
    const affecio = screen.getByRole("dialog", { name: "Affecio Hacks '26" });
    expect(within(affecio).getByText("Participation · Affecio")).toBeTruthy();
    await user.click(within(affecio).getByRole("button", { name: "Close certificate preview" }));
    await user.click(screen.getByRole("button", { name: "View Codex 48 · National-Level Hackathon full size" }));
    const preview = screen.getByRole("dialog", { name: "Codex 48 · National-Level Hackathon" });
    expect(within(preview).getByText("Participation · WeCodeCoders")).toBeTruthy();
    await user.click(within(preview).getByRole("button", { name: "Close certificate preview" }));
    await user.click(screen.getByRole("button", { name: "View Orbix · 48-Hour Global Open Innovation Hackathon full size" }));
    const orbix = screen.getByRole("dialog", { name: "Orbix · 48-Hour Global Open Innovation Hackathon" });
    expect(within(orbix).getByText("Participation · Makers Need More · 21–23 Nov 2026")).toBeTruthy();
    await user.click(within(orbix).getByRole("button", { name: "Close certificate preview" }));
    await user.click(screen.getByRole("button", { name: "View CodeHack India · National-Level Hackathon full size" }));
    const codeHack = screen.getByRole("dialog", { name: "CodeHack India · National-Level Hackathon" });
    expect(within(codeHack).getByText("Participation · WeCodeCoders")).toBeTruthy();
    await user.click(within(codeHack).getByRole("button", { name: "Close certificate preview" }));
    expect(screen.queryByText("Top 50", { exact: true })).toBeNull();
    await user.click(screen.getByRole("button", { name: "All", exact: true }));
    await user.selectOptions(screen.getByLabelText("Sort"), "archive");
    expect(document.querySelector(".cert-caption h2")?.textContent).toBe("GitHub Hands-On Workshop");
    await user.selectOptions(screen.getByLabelText("Sort"), "newest");
    expect(document.querySelector(".cert-caption h2")?.textContent).toBe("Orbix · 48-Hour Global Open Innovation Hackathon");
  });
});


describe("recruiter bubble index", () => {
  it("opens an accessible menu, closes on Escape, and reaches every chapter", async () => {
    const user = userEvent.setup();
    // Reduced motion keeps the pills static so the test can query them mid-interaction.
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: true, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(),
      addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(),
    }));
    render(<RecruiterPortfolio onReturnToDesktop={() => {}} />);
    const trigger = screen.getByRole("button", { name: /open the menu/i });
    const dialog = document.getElementById("rv-menu") as HTMLDialogElement & { showModal: () => void };

    expect(dialog.open).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    await user.click(trigger);
    expect(dialog.open).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("navigation", { name: "Sections" }).querySelectorAll("a")).toHaveLength(7);

    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    dialog.close();
    fireEvent(dialog, new Event("close"));
    await waitFor(() => expect(trigger.getAttribute("aria-expanded")).toBe("false"));
    expect(dialog.open).toBe(false);

    await user.click(trigger);
    await user.click(screen.getByRole("link", { name: /03\s*work/i }));
    await waitFor(() => expect(dialog.open).toBe(false));
  });
});

describe("Campus+ analytics snapshot", () => {
  it("shows the captured numbers and cropped chart in the case study without traffic sources", () => {
    render(<ProjectDetailApp payload={{ id: "campus-plus" }} />);
    const section = screen.getByRole("region", { name: /A snapshot of usage/ });
    expect(within(section).getByText("2,025")).toBeTruthy();
    expect(within(section).getByText("7,874")).toBeTruthy();
    expect(within(section).getByText("46%")).toBeTruthy();
    expect(within(section).getByText("30-day snapshot")).toBeTruthy();
    expect(within(section).getByText(/not a live counter/i)).toBeTruthy();
    expect(within(section).getByRole("img", { name: /Vercel analytics snapshot/ })).toBeTruthy();
    expect(section.textContent).not.toMatch(/referr?ers|reddit|instagram/i);
  });

  it("reveals portfolio sections gently as they enter view without pinning the page", () => {
    const { container } = render(<RecruiterPortfolio onReturnToDesktop={() => {}} />);
    expect(container.querySelector("#rv-hero-title")?.parentElement?.classList.contains("rv-hero")).toBe(true);
    expect(container.querySelector(".rv-hero-copy #rv-hero-title")).toBeNull();
    expect(container.querySelectorAll("[data-scroll-reveal]").length).toBeGreaterThan(10);
    expect(container.querySelector("[data-scroll-reveal='left']")).toBeTruthy();
    expect(container.querySelector("[data-scroll-reveal='right']")).toBeTruthy();
    expect(container.querySelectorAll(".rv-project[data-scroll-reveal]")).toHaveLength(4);
    expect(document.querySelector('#rv-menu a[href="#flow"]')).toBeTruthy();
    const flowTrack = container.querySelector(".rv-flow-track");
    expect(flowTrack?.getAttribute("aria-label")).toBe("I turn curious ideas into thoughtful web experiences, campus products, and small electronics experiments — learning by building, refining, and making useful software.");
    expect(flowTrack?.querySelectorAll("svg")).toHaveLength(5);
    expect(flowTrack?.children).toHaveLength(12);
    expect(container.querySelector(".rv-project-scene")).toBeNull();
    expect(container.querySelector(".pin-stage")).toBeNull();
    const snapshot = screen.getByLabelText("Campus+ usage snapshot");
    expect(within(snapshot).getByText("2,025")).toBeTruthy();
    expect(within(snapshot).getByText("7,874")).toBeTruthy();
    expect(within(snapshot).getByText("46%")).toBeTruthy();
    expect(snapshot.textContent).not.toMatch(/referr?ers|reddit|instagram/i);
  });
});
