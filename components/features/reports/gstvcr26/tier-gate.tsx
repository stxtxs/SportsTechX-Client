"use client";
/**
 * GSTVCR26 · tier gating for parts of the report.
 *
 * A block listed in GSTVCR26_GATED_BLOCKS (content-defaults.ts) renders only
 * for the tiers named there; everyone else sees its heading and a short
 * upgrade card. Admins and the admin editor's preview always see everything.
 * The gated block is not mounted at all for other tiers, so it fetches no data.
 *
 * The server enforces the same rule: gated endpoints return 402 to Explore
 * (which is why they are never fetched for Explore here, as a 402 opens the
 * global upgrade modal), and ranked lists come back cut to the free top 10.
 */
import { Fragment, createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { getUserType, useUserProfile, type UserType } from "@/hooks/use-user-profile";
import { BRAND } from "./brand";
import { GSTVCR26_GATED_BLOCKS, type Gstvcr26GatedBlock } from "./content-defaults";

const MONO = "'CommitMono','DM Mono',monospace";
/** Plans & Pricing on the public landing page. */
const PLANS_URL = "/#pricing";
const TIER_NAME: Record<UserType, string> = { explore: "Explore", raise: "Raise", scout: "Scout" };
/** Product wordmark colours, as on the Explore fit box (components/explore/explore.css). */
const TIER_COLOR: Partial<Record<UserType, string>> = { raise: "#4580EC", scout: "#1CC3A4" };

/** "Raise" / "Scout" set as the product wordmark: italic, uppercase, in the product colour. */
export function ProductMark({ tier }: { tier: UserType }) {
  return (
    <span style={{ fontFamily: "'new-frank','New Frank',inherit", fontStyle: "italic", fontWeight: 400, textTransform: "uppercase", letterSpacing: "0.08em", color: TIER_COLOR[tier] ?? "inherit" }}>
      {TIER_NAME[tier]}
    </span>
  );
}

type Theme = { bgCard: string; border: string; text: string; textMuted: string; titleColor: string };

/** Whether the viewer may see `block`. `undefined` while the profile is loading. */
export function useGstvcr26BlockAccess(block: Gstvcr26GatedBlock, bypass = false): boolean | undefined {
  const { data: profile, isLoading } = useUserProfile();
  if (bypass) return true;
  if (isLoading && !profile) return undefined;
  if (profile?.user_role === "admin") return true;
  return (GSTVCR26_GATED_BLOCKS[block].tiers as readonly UserType[]).includes(getUserType(profile));
}

/** true for Raise, Scout and admins; false for Explore and signed-out readers; undefined while loading. */
export function useGstvcr26PaidAccess(bypass = false): boolean | undefined {
  const { data: profile, isLoading } = useUserProfile();
  if (bypass) return true;
  if (isLoading && !profile) return undefined;
  if (profile?.user_role === "admin") return true;
  return getUserType(profile) !== "explore";
}

export function TierGate({ block, bypass, header, t, isMobile, open = true, children }: {
  block: Gstvcr26GatedBlock;
  /** Skip the check (admin editor preview). */
  bypass?: boolean;
  /** The block's own heading, shown above the upgrade card. */
  header: ReactNode;
  t: Theme;
  isMobile: boolean;
  /** false shows only the heading (collapsed chart); the upgrade card appears when it is opened. */
  open?: boolean;
  children: ReactNode;
}) {
  const access = useGstvcr26BlockAccess(block, bypass);
  if (access) return <>{children}</>;
  return (
    <div style={{ marginTop: 72 }} className="stx-reveal">
      {header}
      {!open ? null : access === undefined ? (
        <div style={{ height: 160, marginTop: 24, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 6 }} />
      ) : (
        <GateCard block={block} t={t} isMobile={isMobile} />
      )}
    </div>
  );
}

/**
 * Locked state: blurred placeholder rows (no real content is in the page) under
 * one call to action. Also used on its own for a gated part inside a free block.
 */
/** Lock-card messages from the report document (`content.gateMessages`); the code copy is the fallback. */
export const GateMessages = createContext<Partial<Record<Gstvcr26GatedBlock, string>>>({});

export function GateCard({ block, t, isMobile, compact = false, style, rows = 5 }: {
  block: Gstvcr26GatedBlock;
  t: Theme;
  isMobile: boolean;
  /** Narrow column: smaller padding. */
  compact?: boolean;
  style?: CSSProperties;
  /** Placeholder rows drawn under the blur. */
  rows?: number;
}) {
  const cfg = GSTVCR26_GATED_BLOCKS[block];
  const message = useContext(GateMessages)[block] || cfg.message;
  const tight = isMobile || compact;
  return (
    <div role="note" style={{ ...style, marginTop: style?.marginTop ?? 24, position: "relative", overflow: "hidden", background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 6, minHeight: tight ? 300 : 260 }}>
      <div aria-hidden="true" style={{ filter: "blur(5px)", opacity: 0.7, padding: tight ? "20px 16px" : "24px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 24, height: 24, borderRadius: 6, background: t.border, flexShrink: 0 }} />
            <div style={{ height: 10, borderRadius: 4, background: t.border, width: `${78 - ((i * 17) % 36)}%` }} />
            <div style={{ marginLeft: "auto", width: 52, height: 12, borderRadius: 4, background: t.border, flexShrink: 0 }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: tight ? 12 : 24 }}>
        <div style={{ maxWidth: 560, textAlign: "center", background: t.bgCard, border: `1px solid ${t.border}`, borderTop: `3px solid ${BRAND.pink}`, borderRadius: 6, padding: tight ? "18px 16px" : "24px 28px", boxShadow: "0 8px 30px rgba(0,0,0,0.08)" }}>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: t.text, margin: 0 }}>{message}</p>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: t.text, margin: "8px 0 16px" }}>
            Available only with{" "}
            {cfg.tiers.map((x, i) => (
              <Fragment key={x}>{i > 0 && " and "}<span style={{ whiteSpace: "nowrap" }}>Atlas <ProductMark tier={x} /></span></Fragment>
            ))}.
          </p>
          <a href={PLANS_URL} style={{ display: "inline-block", fontFamily: MONO, fontSize: 12, letterSpacing: 1.5, textTransform: "uppercase", color: "#fff", background: BRAND.pink, padding: "10px 22px", borderRadius: 99, textDecoration: "none" }}>
            Unlock with Atlas Raise or Scout
          </a>
        </div>
      </div>
    </div>
  );
}
