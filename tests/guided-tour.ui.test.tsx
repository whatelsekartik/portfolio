// @vitest-environment jsdom
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { gsap } from "gsap";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Desktop from "../src/components/Desktop";
import { SystemProvider } from "../src/context/SystemContext";
import { ToastProvider } from "../src/context/ToastContext";
import { WindowManagerProvider } from "../src/context/WindowManagerContext";
import { TOUR_STEPS } from "../src/tour/tourSteps";

function renderDesktop() {
  return render(
    <StrictMode>
      <ToastProvider>
        <SystemProvider>
          <WindowManagerProvider>
            <Desktop ready onOpenRecruiterView={vi.fn()} />
          </WindowManagerProvider>
        </SystemProvider>
      </ToastProvider>
    </StrictMode>
  );
}

/** Lets timers inside the tour's choreography run. */
function advance(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

beforeEach(() => {
  localStorage.clear();
  history.replaceState({}, "", "/");
  Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: 1280 });
  Object.defineProperty(window, "innerHeight", { configurable: true, writable: true, value: 900 });
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false, media: query,
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
    addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(),
  }));
  window.requestAnimationFrame = (callback) => window.setTimeout(() => callback(Date.now()), 0);
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  gsap.globalTimeline.clear();
  gsap.ticker.sleep();
  vi.restoreAllMocks();
});

describe("guided tour", () => {
  it("is offered from the desktop, the welcome card and the Apple menu", async () => {
    const user = userEvent.setup();
    renderDesktop();
    const welcome = screen.getByRole("dialog", { name: /Hey, I'm Kartik/ });
    expect(within(welcome).getByRole("button", { name: /Take me on a tour/ })).toBeTruthy();

    await user.click(within(welcome).getByRole("button", { name: /Take me on a tour/ }));
    expect(screen.getByRole("dialog", { name: /Guided tour, step 1 of/ })).toBeTruthy();
    // Starting the tour dismisses the first-run guide and hides its invitation.
    expect(screen.queryByRole("dialog", { name: /Hey, I'm Kartik/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Take me on a tour of this portfolio" })).toBeNull();
  });

  it("starts again from the Apple menu and from the desk button", async () => {
    const user = userEvent.setup();
    renderDesktop();
    await user.click(screen.getByRole("button", { name: "Close welcome guide" }));
    const invite = await screen.findByRole("button", { name: "Take me on a tour of this portfolio" });
    await user.click(invite);
    expect(screen.getByRole("dialog", { name: /Guided tour, step 1 of/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "End the tour" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: /Guided tour/ })).toBeNull());

    await user.click(screen.getByRole("button", { name: "Apple menu" }));
    await user.click(screen.getByRole("menuitem", { name: /Take me on a tour/ }));
    expect(screen.getByRole("dialog", { name: /Guided tour, step 1 of/ })).toBeTruthy();
  });

  it("steers with the keyboard and stops with Escape", async () => {
    const user = userEvent.setup();
    renderDesktop();
    await user.click(screen.getByRole("button", { name: "Apple menu" }));
    await user.click(screen.getByRole("menuitem", { name: /Take me on a tour/ }));
    const first = TOUR_STEPS.length.toFixed(0).padStart(2, "0");
    expect(screen.getByRole("dialog", { name: new RegExp(`step 1 of ${first}`) })).toBeTruthy();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("dialog", { name: /step 2 of/ })).toBeTruthy();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("dialog", { name: /step 1 of/ })).toBeTruthy();

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: /Guided tour/ })).toBeNull());
    // Leaving the tour gives the desk back.
    expect(screen.getByRole("button", { name: "Take me on a tour of this portfolio" })).toBeTruthy();
  });

  it("drives the real desktop: opens a node, opens the projects window and leaves no class behind", async () => {
    const user = userEvent.setup();
    renderDesktop();
    await user.click(screen.getByRole("button", { name: "Apple menu" }));
    await user.click(screen.getByRole("menuitem", { name: /Take me on a tour/ }));

    // Step 01 is the centred intro that clears the desk; step 02 rests on the Apple menu.
    await user.click(screen.getByRole("button", { name: "Next →" }));
    await waitFor(
      () => expect(document.querySelector(".tour-hover-target")).toBeTruthy(),
      { timeout: 4000 }
    );
    expect(screen.getByRole("status").textContent).toContain("MENU BAR");

    // Step 03 lands on the Projects desktop icon, whose own double-click opens the window.
    await user.click(screen.getByRole("button", { name: "Next →" }));
    await waitFor(() => expect(document.querySelector('.desktop-icon-grid .tour-hover-target')).toBeTruthy(), { timeout: 4000 });
    expect(screen.getByRole("status").textContent).toContain("My Projects");

    await user.click(screen.getByRole("button", { name: "Next →" }));
    // Let the cursor travel and double-click the icon.
    await advance(1500);
    expect(await screen.findByRole("dialog", { name: "My Projects" })).toBeTruthy();

    // The next beat points at real text inside the window: a live DOM selection sweeps
    // across the Projects heading, painted by the site's own ::selection.
    await user.click(screen.getByRole("button", { name: "Next →" }));
    // It sweeps word by word, so wait for the whole heading to be selected.
    await waitFor(
      // (The heading breaks across two lines, so the browser joins words differently.)
      () => expect((window.getSelection()?.toString() ?? "").replace(/\s+/g, "").toUpperCase()).toBe("MADETOBEUSED."),
      { timeout: 6000 }
    );

    await user.click(screen.getByRole("button", { name: "End the tour" }));
    await waitFor(() => expect(document.querySelector(".tour-layer")).toBeNull());
    expect(document.querySelector(".tour-hover-target")).toBeNull();
    expect(window.getSelection()?.toString() ?? "").toBe("");
    // Windows the tour opened stay open, exactly as if the visitor had opened them.
    expect(screen.getByRole("dialog", { name: "My Projects" })).toBeTruthy();
  }, 20000);

  it("describes every step with real copy", () => {
    expect(TOUR_STEPS.length).toBeGreaterThan(8);
    for (const step of TOUR_STEPS) {
      expect(step.title.length).toBeGreaterThan(4);
      expect(step.body.length).toBeGreaterThan(20);
      if (!step.centered) expect(step.target).toBeTruthy();
    }
  });
});
