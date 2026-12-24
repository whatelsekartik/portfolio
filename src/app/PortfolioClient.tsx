"use client";
import dynamic from "next/dynamic";

// The desktop depends on window size, localStorage and the URL hash, so it only runs in the browser.
const App = dynamic(() => import("../portfolio/App"), {
  ssr: false,
  loading: () => <div style={{ position: "fixed", inset: 0, background: "#f1e8d6" }} />,
});

export default function PortfolioClient() {
  return <App />;
}
