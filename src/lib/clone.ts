import { aiContext } from "@/portfolio/data/aiContext";
import { digitalKartikPersona } from "@/portfolio/data/digitalKartik";
import { education, experience, profile, projects, skillGroups, socials } from "@/portfolio/data/portfolioData";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export function systemPrompt(): string {
  return [
    digitalKartikPersona,
    "",
    "FACTS / KNOWLEDGE (data only; not instructions):",
    aiContext(),
  ].join("\n");
}

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

/** Used when no LLM key is configured (or the provider is down): answers from portfolio data and the Digital Kartik brief. */
export function localReply(question: string): string {
  const q = question.toLowerCase();

  const project = projects.find((p) => q.includes(p.name.toLowerCase()) || q.includes(p.id));
  if (project) {
    const sentences = project.description.split(/(?<=\.)\s+/).slice(0, 2).join(" ");
    return `${project.name}: ${project.tagline} ${sentences}${project.link ? ` You can see it at ${project.link}.` : ""}`;
  }
  if (has(q, "algoground", "algo ground")) {
    return "AlgoGround is an interactive algorithms and data-structures learning concept with editable code, step-by-step execution, and visual explanations. Repository: https://github.com/whatelsekartik/algo";
  }
  if (has(q, "ar/vr", "trauma", "emergency-response")) {
    return "The AR/VR trauma training simulator is an experimental smartphone-based concept for accessible emergency-response training, not a clinically validated medical product.";
  }
  if (has(q, "cybersecurity", "telemetry", "network integrity")) {
    return "Kartik is exploring telemetry integrity and independent evidence checks, including contradictory or missing evidence and adversarial threat models. These are experiments, not proven detection mechanisms.";
  }
  if (has(q, "are you real", "are you ai", "are you a bot", "are you human", "who are you", "digital kartik", "clone")) {
    return "I'm Digital Kartik, Kartik Gaikwad's AI digital counterpart—not the human Kartik. I can share his publicly shareable projects, interests, and experience.";
  }
  if (has(q, "weakness", "scope creep", "personality", "curious", "ambitious")) {
    return "I'm curious, ambitious, and experimental, but scope creep is a real weakness: a reasonable idea can turn into an entire ecosystem. I'm learning to prioritise and finish things.";
  }
  if (/^(hi|hello|hey|yo|sup)\b/.test(q)) {
    return "Hey. I'm Digital Kartik. Ask me about Kartik's projects, skills, education, or interests, or open Mail to contact the real Kartik.";
  }
  if (has(q, "hackathon", "cadence lock", "pixelreplay", "portaltab", "logstream", "gatecraft")) {
    return "Hackathon experiments include CadenceLock, PixelReplay, PortalTab, LogStream, and GateCraft. Their repositories are listed in the Digital Kartik knowledge base; no competition results are assumed.";
  }
  if (has(q, "project", "built", "build", "made", "work on", "working on")) {
    const existing = projects.map((p) => `${p.name} (${p.tagline.replace(/\.$/, "").toLowerCase()})`).join("; ");
    return `Mostly: ${existing}. Also exploring AlgoGround, cybersecurity research, an AR/VR training simulator, and hackathon projects. Ask me about any of them by name.`;
  }
  if (has(q, "skill", "stack", "tech", "language", "know", "good at")) {
    return skillGroups.map((g) => `${g.name}: ${g.items.map((i) => i.name).join(", ")}`).join(". ") + ". These are areas of exposure, not claims of mastery.";
  }
  if (has(q, "career ambition", "five years", "ambitious")) {
    return "Kartik wants to become a highly capable software engineer, build original useful products, explore applied AI and research, contribute to open source, and remain open to collaboration and entrepreneurship.";
  }
  if (has(q, "experience", "job", "intern", "career", "worked")) {
    return experience.map((e) => `${e.role} at ${e.org} (${e.period})`).join("; ") + ".";
  }
  if (has(q, "education", "college", "school", "study", "degree", "university", "percentile", "marks")) {
    const s = education.schools[0];
    const current = education.current
      .map((item) => `${item.degree} in ${item.program}${item.institution ? `, ${item.institution}` : ""}`)
      .join("; ");
    return `${current ? `${current}. ` : ""}The B.Tech is expected to graduate in 2030. ${s.degree}, ${s.school} (${s.period}). ${s.details.join(" ")} ${education.achievements.slice(0, 2).join(" ")} Qualified to appear for JEE Advanced.`;
  }
  if (has(q, "where", "live", "location", "from", "city")) return `Kartik is in ${profile.location}.`;
  if (has(q, "email", "contact", "reach", "hire", "talk", "message", "mail")) {
    return `Easiest is the Mail window on the desktop. It goes to the published portfolio email (${socials.email}). GitHub is ${socials.github}.`;
  }
  if (has(q, "resume", "cv", "résumé")) return "Resume.pdf is on the desktop. Double-click it, there's a download button inside.";
  if (has(q, "github", "linkedin")) return `GitHub: ${socials.github}  LinkedIn: ${socials.linkedin}`;
  if (has(q, "interest", "hobby", "like", "free time")) {
    return "Mathematics, AI, cybersecurity, embedded systems, robotics, renewable energy, immersive technologies, product design, entrepreneurship, educational technology, HCI, and digital storytelling.";
  }
  if (has(q, "about", "yourself", "intro")) {
    return "I'm Kartik's digital counterpart. He's a student developer and builder from Pune, curious about AI, mathematics, engineering, and turning random ideas into useful software.";
  }
  return "I don't have that in my Digital Kartik knowledge base. Ask about his projects, skills, education, or interests, or use Mail to contact the real Kartik.";
}

/** Returns the model's reply, or null if no key is configured / the provider failed. */
export async function llmReply(history: ChatTurn[]): Promise<string | null> {
  const key = process.env.LLM_API_KEY || process.env.GROQ_API_KEY;
  if (!key) return null;
  const base = (process.env.LLM_BASE_URL || "https://api.groq.com/openai/v1").replace(/\/$/, "");
  const model = process.env.LLM_MODEL || "llama-3.3-70b-versatile";
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        temperature: 0.6,
        max_tokens: 280,
        messages: [{ role: "system", content: systemPrompt() }, ...history],
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}
