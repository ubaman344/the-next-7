import type { Notes } from "./records";

export function email(name: string, notes: Notes) {
  const hello = notes.founder.trim() || name + " team";
  const audience = notes.audience.trim() || "potential customers";
  return [
    "Subject: A growth experiment for " + name,
    "Hi " + hello + ",",
    "I’m Aman. I work on growth and go-to-market strategy.",
    notes.observation.trim(),
    "I’d like to test a way to reach " + audience + ".",
    notes.experiment.trim(),
    "Would you be open to a short conversation about how you measure activation today?",
    "Best,\nAman",
  ].filter(Boolean).join("\n\n");
}

export function linkedin(name: string, notes: Notes) {
  return [
    "Hi " + (notes.founder.trim() || name + " team") + ", I’m Aman.",
    notes.observation.trim(),
    notes.experiment.trim() || "I’d love to learn how " + name + " brings new users on board.",
    "Open to connecting?",
  ].filter(Boolean).join(" ");
}
