export const chapters = [
  { id: "ch-0", n: "00", title: "Know me" },
  { id: "ch-1", n: "01", title: "A little about me" },
  { id: "ch-2", n: "02", title: "Five words" },
  { id: "ch-3", n: "03", title: "Two sides, one person" },
  { id: "ch-4", n: "04", title: "What I like building" },
  { id: "ch-5", n: "05", title: "Something I'm building" },
  { id: "ch-6", n: "06", title: "My day, my rhythm" },
  { id: "ch-7", n: "07", title: "An honest look inward" },
  { id: "ch-8", n: "08", title: "Reflection into action" },
  { id: "ch-9", n: "09", title: "Taking care of the process" },
  { id: "ch-10", n: "10", title: "Still becoming" },
];

export const swot = {
  S: { key: "S", name: "Strengths", color: "#4fb3a9", items: ["Self-learning curiosity", "Patience", "Creative initiative"] },
  W: { key: "W", name: "Weaknesses", color: "#e5a24d", items: ["Over-polishing small details", "Juggling too many ideas"] },
  O: { key: "O", name: "Opportunities", color: "#86dccf", items: ["College clubs", "Peer teamwork", "Student competitions"] },
  T: { key: "T", name: "Threats", color: "#d4682f", items: ["Social media distractions", "Peer comparison pressure"] },
} as const;

export function goTo(id: string, reducedMotion: boolean) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
}
