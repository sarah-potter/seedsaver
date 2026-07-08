export type VendorAdapter = "shopify" | "bakercreek" | "generic";

export interface VendorConfig {
  /** Canonical hostname without a leading www. */
  hostname: string;
  /** Additional hostnames that map to the same vendor (e.g. shop. subdomain). */
  hostAliases?: string[];
  /** Display name, matched against the seeded grower record. */
  name: string;
  /** Lowercase name fragments used to resolve a grower to this vendor. */
  nameAliases: string[];
  adapter: VendorAdapter;
}

export const VENDORS: VendorConfig[] = [
  {
    hostname: "rareseeds.com",
    name: "Baker Creek Heirloom Seeds",
    nameAliases: ["baker creek", "rare seeds", "rareseeds"],
    adapter: "bakercreek",
  },
  {
    hostname: "botanicalinterests.com",
    name: "Botanical Interests",
    nameAliases: ["botanical interests"],
    adapter: "shopify",
  },
  {
    hostname: "edenbrothers.com",
    name: "Eden Brothers",
    nameAliases: ["eden brothers"],
    adapter: "shopify",
  },
  {
    hostname: "floretflowers.com",
    hostAliases: ["shop.floretflowers.com"],
    name: "Floret",
    nameAliases: ["floret"],
    adapter: "shopify",
  },
  {
    hostname: "jig-bee.com",
    name: "Jig-Bee Flower Farm",
    nameAliases: ["jig-bee", "jig bee", "jigbee"],
    adapter: "shopify",
  },
  {
    hostname: "newearthseeds.com",
    name: "New Earth Seeds",
    nameAliases: ["new earth"],
    adapter: "shopify",
  },
  {
    hostname: "threebrothersblooms.com",
    name: "Three Brothers Blooms",
    nameAliases: ["three brothers blooms", "three brothers"],
    adapter: "generic",
  },
  {
    hostname: "johnnyseeds.com",
    name: "Johnny's Selected Seeds",
    nameAliases: ["johnny", "johnnys", "johnny's"],
    adapter: "generic",
  },
];

export function normalizeHostname(host: string): string {
  return host.trim().toLowerCase().replace(/^www\./, "");
}

export function getVendorByUrl(url: string): VendorConfig | null {
  let host: string;
  try {
    host = normalizeHostname(new URL(url).hostname);
  } catch {
    return null;
  }
  return (
    VENDORS.find((v) => {
      const hosts = [v.hostname, ...(v.hostAliases ?? [])].map(normalizeHostname);
      return hosts.some((h) => host === h || host.endsWith(`.${h}`));
    }) ?? null
  );
}

export function getVendorByName(name: string): VendorConfig | null {
  const n = name.trim().toLowerCase();
  if (!n) return null;
  return (
    VENDORS.find(
      (v) => v.name.toLowerCase() === n || v.nameAliases.some((alias) => n.includes(alias))
    ) ?? null
  );
}
