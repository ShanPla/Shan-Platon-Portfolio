// Small helpers shared by several components.

/** Two digits, so the first item is 01. */
export const pad = (n) => String(n).padStart(2, "0");

/** Whether the reader asked their system for less motion. */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// How far under the header a section's top can be and still count as the
// one being read. Enough that a section further down doesn't take over too
// early, and small enough that the short About section keeps its turn.
const READING_LINE = 100;

// The hash for the section being read: none for the first one (the hero),
// and the last one at the page's end, where it may never reach the line.
export function hashInView() {
  const sections = [...document.querySelectorAll("section[id]")];
  if (sections.length === 0) return "";
  const line = (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0) + READING_LINE;
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const current = atEnd
    ? sections[sections.length - 1]
    : sections.filter((section) => section.getBoundingClientRect().top <= line).pop();
  return !current || current === sections[0] ? "" : `#${current.id}`;
}

/**
 * Days in a row with contributions, ending today. Today can still be empty
 * without breaking the streak, since the day isn't over. days: oldest first.
 */
export function currentStreak(days) {
  let i = days.length - 1;
  if (days[i]?.count === 0) i -= 1;
  let streak = 0;
  while (i >= 0 && days[i].count > 0) {
    streak += 1;
    i -= 1;
  }
  return streak;
}
