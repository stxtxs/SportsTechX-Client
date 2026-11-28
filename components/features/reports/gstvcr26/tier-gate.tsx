"use client";
/**
 * GSTVCR26 · tier gating for parts of the report.
 *
 * A block listed in GSTVCR26_GATED_BLOCKS (content-defaults.ts) renders only
 * for the tiers named there; everyone else sees its heading and a short
 * upgrade card. Admins and the admin editor's preview always see everything.
 * The gated block is not mounted at all for other tiers, so it fetches no data.
 *
 * Note: this hides the block in the page. The block's API endpoint is not
 * tier-checked here; that needs a server change to be airtight.
 */
import type { ReactNode } from "react";
import { getUserType, useUserProfile, type UserType } from "@/hooks/use-user-profile";
import { BRAND } from "./brand";
import { GSTVCR26_GATED_BLOCKS, type Gstvcr26GatedBlock } from "./content-defaults";

const MONO = "'CommitMono','DM Mono',monospace";
const TIER_NAME: Record<UserType, string> = { explore: "Explore", raise: "Raise", scout: "Scout" };

type Theme = { bgCard: string; border: string; text: string; textMuted: string; titleColor: string };

/** Whether the viewer may see `block`. `undefined` while the profile is loading. */
export function useGstvcr26BlockAccess(block: Gstvcr26GatedBlock, bypass = false): boolean | undefined {
  const { data: profile, isLoading } = useUserProfile();
  if (bypass) return true;
  if (isLoading && !profile) return undefined;
  if (profile?.user_role === "admin") return true;
  return (GSTVCR26_GATED_BLOCKS[block].tiers as readonly UserType[]).includes(getUserType(profile));
}

export function TierGate({ block, bypass, header, t, isMobile, children }: {
  block: Gstvcr26GatedBlock;
  /** Skip the check (admin editor preview). */
  bypass?: boolean;
  /** The block's own heading, shown above the upgrade card. */
  header: ReactNode;
  t: Theme;
  isMobile: boolean;
  children: ReactNode;
}) {
  const access = useGstvcr26BlockAccess(block, bypass);
  if (access) return <>{children}</>;
  const cfg = GSTVCR26_GATED_BLOCKS[block];
  const tiers = cfg.tiers.map((x) => TIER_NAME[x]).join(" and ");
  return (
    <div style={{ marginTop: 72 }} className="stx-reveal">
      {header}
      {access === undefined ? (
        <div style={{ height: 160, marginTop: 24, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 6 }} />
      ) : (
        <div role="note" style={{ marginTop: 24, padding: isMobile ? "24px 20px" : "32px 36px", background: t.bgCard, border: `1px solid ${t.border}`, borderLeft: `3px solid ${BRAND.pink}`, borderRadius: 6, display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "flex-start" : "center", justifyContent: "space-between", gap: 20 }}>
          <div style={{ maxWidth: 620 }}>
            <p style={{ fontFamily: MONO, fontSize: 12, letterSpacing: 2, textTransform: "uppercase", color: BRAND.pink, margin: "0 0 10px" }}>
              Atlas {tiers}
            </p>
            <p style={{ fontSize: 16, lineHeight: 1.6, color: t.text, margin: 0 }}>{cfg.message}</p>
          </div>
          <a href="/solutions" style={{ fontFamily: MONO, fontSize: 12, letterSpacing: 1.5, textTransform: "uppercase", color: "#fff", background: BRAND.pink, padding: "10px 22px", borderRadius: 99, textDecoration: "none", whiteSpace: "nowrap" }}>
            See plans
          </a>
        </div>
      )}
    </div>
  );
}
