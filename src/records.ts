export const fields = {
  founder: "Founder name",
  source: "Source link",
  observation: "Verified observation",
  audience: "Target customer",
  experiment: "Proposed growth experiment",
};
export type Notes = Record<keyof typeof fields | "email" | "linkedin", string>;
export const blank: Notes = { founder:"", source:"", observation:"", audience:"", experiment:"", email:"", linkedin:"" };
export const prefix = "tn7:notes:";

export function readNotes(key: string): Notes {
  const value = JSON.parse(localStorage.getItem(key) ?? "{}");
  const result = {...blank};
  for (const field of Object.keys(result) as (keyof Notes)[]) {
    if (typeof value?.[field] === "string") result[field] = value[field];
  }
  return result;
}
