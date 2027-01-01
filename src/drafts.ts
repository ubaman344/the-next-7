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

export function proposal(name: string, notes: Notes) {
  if (![notes.audience, notes.observation, notes.experiment].every(value => value.trim())) return "";
  return [
    name + " | 30-day growth proposal",
    "Prepared by Aman",
    "Target customer\n" + notes.audience.trim(),
    "Observation\n" + notes.observation.trim(),
    "Days 1–7 · Establish the baseline\nAgree on an activation event and record the current share of signups who reach it within seven days.",
    "Days 8–21 · Run one experiment\n" + notes.experiment.trim(),
    "Days 22–30 · Evaluate\nCompare seven-day activation for exposed and baseline cohorts. Report cohort sizes, conversion rates and limitations before recommending a rollout.",
    "Next step\nConfirm the target segment, activation event and experiment owner together.",
  ].join("\n\n");
}
