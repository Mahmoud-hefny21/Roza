import { createHash, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { site, type Story } from "../data/site-content";
import Book from "../components/Book";

const COOKIE_NAME = "story_unlocked";

export const dynamic = "force-dynamic";

function parseStartDate(raw: string | undefined, fallback: string): string {
  const v = raw?.trim();
  if (!v) return fallback;
  let y: number, m: number, d: number;
  const iso = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(v);
  const dmy = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(v);
  const compact = /^(\d{2})(\d{2})[-/](\d{4})$/.exec(v);
  if (iso) {
    y = Number(iso[1]);
    m = Number(iso[2]);
    d = Number(iso[3]);
  } else if (dmy) {
    d = Number(dmy[1]);
    m = Number(dmy[2]);
    y = Number(dmy[3]);
  } else if (compact) {
    d = Number(compact[1]);
    m = Number(compact[2]);
    y = Number(compact[3]);
  } else {
    return fallback;
  }
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return fallback;
  }
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
function firstInitial(name: string): string {
  return (Array.from(name.trim())[0] || "").toUpperCase();
}
function getStory(): Story {
  const first = process.env.STORY_FIRST_NAME?.trim() || site.coupleNames.first;
  const second =
    process.env.STORY_SECOND_NAME?.trim() || site.coupleNames.second;
  return {
    ...site,
    coupleNames: { first, second },
    relationshipStartDate: parseStartDate(
      process.env.STORY_START_DATE,
      site.relationshipStartDate,
    ),
  };
}
function equal(a: string, b: string) {
  const digest = (x: string) =>
    createHash("sha256").update(x.trim().toLowerCase()).digest();
  return timingSafeEqual(digest(a), digest(b));
}
function sessionToken(secret: string) {
  return createHash("sha256")
    .update("story-session:" + secret.trim().toLowerCase())
    .digest("hex");
}
async function unlock(input: string): Promise<Story | null> {
  "use server";
  const secret = process.env.STORY_PASSWORD;
  if (!secret || typeof input !== "string" || !equal(input, secret))
    return null;
  const jar = await cookies();
  const h = await headers();
  const isHttps = h.get("x-forwarded-proto") === "https";
  jar.set(COOKIE_NAME, sessionToken(secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return getStory();
}
export default async function Page() {
  const secret = process.env.STORY_PASSWORD;
  let unlocked = !secret;
  if (secret) {
    const jar = await cookies();
    const saved = jar.get(COOKIE_NAME)?.value;
    if (saved && equal(saved, sessionToken(secret))) {
      unlocked = true;
    }
  }
  const story = getStory();
  const { title, subtitle, cover, portrait } = story.hero;
  const initials: [string, string] = [
    firstInitial(story.coupleNames.first),
    firstInitial(story.coupleNames.second),
  ];
  return (
    <Book
      content={unlocked ? story : null}
      intro={{ title, subtitle, cover, portrait, initials }}
      hints={story.password.hints}
      unlock={unlock}
    />
  );
}
