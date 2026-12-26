"use client";
import { memo, useEffect, useRef, useState } from "react";
import MenuBar from "./MenuBar";
import Window from "./Window";
import DesktopIcon from "./DesktopIcon";
import { MacDock } from "./MacDock";
import { FileIcon, IconTrash } from "./Icons";
import { useWindowManager } from "../context/WindowManagerContext";
import { useSystem } from "../context/SystemContext";
import { APPS, readAppRoute, useOpenApp, writeAppRoute } from "../apps/appDefs";
import { renderAppContent } from "../apps/AppRegistry";
import { wallpaperStyle } from "../data/wallpapers";
import type { AppId, WindowInstance } from "../types";
const DESKTOP_APPS: AppId[] = ["finder", "about", "projects", "experience", "resume", "mail", "guestbook", "ask", "terminal"];
const MOBILE_APPS: AppId[] = ["finder", "about", "projects", "resume", "mail", "guestbook", "ask"];
const WindowBody = memo(function WindowBody({ win }: { win: WindowInstance }) { return renderAppContent(win); },
  (a, b) => a.win.id === b.win.id && a.win.appId === b.win.appId && a.win.payload === b.win.payload);

export default function Desktop() {
  const { windows, activeWindowId, closeWindow, minimizeWindow } = useWindowManager();
  const { wallpaperId, customWallpaperSrc, trashEmpty, isShutDown } = useSystem();
  const openApp = useOpenApp();
  // Capture the initial route before workspace synchronization can rewrite the hash.
  const initialRoute = useRef(readAppRoute());
  // A share URL takes precedence over a saved workspace; otherwise the window manager restores the desktop.
  useEffect(() => {
    const route = initialRoute.current;
    if (route) { openApp(route.appId, route.payload, { history: "none" }); return; }
    if (window.innerWidth >= 640 && windows.length === 0) {
      const timer = window.setTimeout(() => openApp("about", undefined, { history: "replace" }), 150);
      return () => window.clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    function onPopState() {
      const route = readAppRoute();
      if (route) { openApp(route.appId, route.payload, { history: "none" }); return; }
      windows.forEach(win => closeWindow(win.id));
    }
    window.addEventListener("popstate", onPopState); return () => window.removeEventListener("popstate", onPopState);
  }, [windows, closeWindow, openApp]);
  useEffect(() => {
    const active = windows.find(win => win.id === activeWindowId && !win.isMinimized);
    if (initialRoute.current) {
      const route = initialRoute.current;
      if (!active || active.appId !== route.appId || JSON.stringify(active.payload ?? {}) !== JSON.stringify(route.payload ?? {})) return;
      initialRoute.current = null;
    }
    if (active) writeAppRoute(active.appId, active.payload, "replace");
    else if (window.location.hash.startsWith("#/")) window.history.replaceState({}, "", window.location.pathname + window.location.search);
  }, [windows, activeWindowId]);
  useEffect(() => {
    function onShortcut(e: KeyboardEvent) {
      const target = e.target;
      const editing = target instanceof HTMLElement && (target.isContentEditable || Boolean(target.closest("input, textarea, select, [contenteditable='true']")));
      if (editing || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || !activeWindowId) return;
      const key = e.key.toLowerCase();
      if (key === "w") { e.preventDefault(); closeWindow(activeWindowId); }
      else if (key === "m") { e.preventDefault(); minimizeWindow(activeWindowId); }
    }
    window.addEventListener("keydown", onShortcut); return () => window.removeEventListener("keydown", onShortcut);
  }, [activeWindowId, closeWindow, minimizeWindow]);
  const style = wallpaperStyle(wallpaperId, customWallpaperSrc);
  return <main className="fixed inset-0 overflow-hidden" style={style} aria-label="Interactive portfolio desktop">
    <MenuBar />
    <div role="group" aria-label="Desktop applications" className="desktop-icon-grid absolute top-8 right-2 bottom-20 flex flex-col flex-wrap-reverse content-start gap-x-0 gap-y-0 max-sm:right-1 max-sm:left-1 max-sm:bottom-20 max-sm:grid max-sm:grid-cols-3 max-sm:gap-y-2 max-sm:content-start max-sm:justify-items-center max-sm:overflow-y-auto max-sm:overflow-x-hidden max-sm:overscroll-contain">
      {DESKTOP_APPS.map(id => <div key={id} className={MOBILE_APPS.includes(id) ? "" : "max-sm:hidden"}><DesktopIcon label={APPS[id].label} icon={<FileIcon kind={APPS[id].icon} className="h-full w-full" />} onOpen={() => openApp(id)} /></div>)}
    </div>
    <div className="desktop-trash-icon absolute right-2 bottom-6 max-sm:hidden"><DesktopIcon label="Trash" icon={<IconTrash className="h-full w-full" full={!trashEmpty} />} onOpen={() => openApp("trash")} /></div>
    <MacDock />
    {windows.map(win => <Window key={win.id} win={win}><WindowBody win={win} /></Window>)}
    {isShutDown && <button type="button" onClick={() => window.location.reload()} className="fixed inset-0 z-[100000] flex cursor-pointer items-center justify-center bg-black p-8 text-center focus-visible:outline-2 focus-visible:outline-offset-[-8px] focus-visible:outline-[#dca45e]">
      <span className="font-chicago max-w-md text-[18px] leading-relaxed text-white">It is now safe to switch off your Macintosh.<br /><span className="text-[13px] text-white/50">(Click anywhere to restart.)</span></span>
    </button>}
  </main>;
}
