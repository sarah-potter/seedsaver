export const colors = {
  background: "var(--color-paper)",
  foreground: "var(--color-pencil)",
  muted: "var(--color-muted)",
  accent: "var(--color-primary-500)",
  border: "var(--color-pencil)",
  secondary: "var(--color-secondary-500)",
  postIt: "var(--color-postit)",
  white: "#ffffff",
} as const;

export const wobbly = "255px 15px 225px 15px / 15px 225px 15px 255px";
export const wobblyMd = "185px 20px 195px 18px / 18px 195px 20px 185px";
export const wobblySm = "125px 12px 135px 10px / 10px 135px 12px 125px";

export const shadows = {
  standard: "4px 4px 0px 0px var(--color-pencil)",
  emphasized: "8px 8px 0px 0px var(--color-pencil)",
  subtle: "3px 3px 0px 0px color-mix(in srgb, var(--color-pencil) 10%, transparent)",
  hover: "2px 2px 0px 0px var(--color-pencil)",
} as const;

export const paperGrain = {
  backgroundImage: "radial-gradient(var(--color-muted) 1px, transparent 1px)",
  backgroundSize: "24px 24px",
} as const;
