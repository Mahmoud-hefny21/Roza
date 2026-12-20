import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { Sparkles, Check, ArrowDown, ArrowUp, Heart } from "lucide-react";
import type { Story } from "../data/site-content";
import { useCue } from "./Sound";
import { Heading, burst } from "./Effects";

import { Modal, type View } from "./Reader";
function parseLocalStart(start: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(start.trim());
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
  return Date.parse(start);
}
function Counter({ start }: { start: string }) {
  const [total, change] = useState(false);
  const cue = useCue();
  const [time, set] = useState<number>();
  useEffect(() => {
    const startMs = parseLocalStart(start);
    function tick() {
      set(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [start]);
  const t = time || 0;
  return (
    <>
      <div className="clock" role="timer">
        {total ? (
          <div>
            <span key={t}>{t.toLocaleString("en-US")}</span>
            <small>Seconds together</small>
          </div>
        ) : (
          [t / 86400, (t / 3600) % 24, (t / 60) % 60, t % 60].map((v, i) => (
            <div key={i}>
              <span key={Math.floor(v)}>
                {time === undefined
                  ? "–"
                  : String(Math.floor(v)).padStart(2, "0")}
              </span>
              <small>{["Days", "Hours", "Minutes", "Seconds"][i]}</small>
            </div>
          ))
        )}
      </div>
      <small>Since {date(start)}</small>
      <button
        className="textLink"
        onClick={() => {
          cue("photo");
          change(!total);
        }}
      >
        {total ? "Show days and hours" : "Count every second"}
      </button>
    </>
  );
}
const date = (str: string) =>
  new Date(str).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
function Album({
  children,
  count,
  onVisit,
}: {
  children: React.ReactNode;
  count: number;
  onVisit?: (index: number) => void;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const [index, select] = useState(0);
  const cue = useCue();
  const onVisitRef = useRef(onVisit);
  onVisitRef.current = onVisit;
  useEffect(() => {
    if (count > 0) onVisitRef.current?.(index);
  }, [index, count]);
  function advance(by: number) {
    cue("photo");
    const next = (index + by + count) % count;
    select(next);
    strip.current?.children[next]?.scrollIntoView({
      block: "nearest",
      inline: "center",
    });
  }
  return (
    <>
      <div
        className="gallery"
        ref={strip}
        onScroll={(e) => {
          const el = e.currentTarget;
          const range = el.scrollWidth - el.clientWidth;
          if (range > 0)
            select(
              Math.max(
                0,
                Math.min(
                  count - 1,
                  Math.round((el.scrollLeft / range) * (count - 1)),
                ),
              ),
            );
        }}
      >
        {children}
      </div>
      {count > 1 && (
        <div className="albumControls">
          <button aria-label="Previous print" onClick={() => advance(-1)}>
            <ArrowUp />
          </button>
          <span aria-live="polite">
            {index + 1} / {count}
          </span>
          <button aria-label="Next print" onClick={() => advance(1)}>
            <ArrowDown />
          </button>
        </div>
      )}
    </>
  );
}
import {MemoryTree} from "./MemoryTree"
export default function Chapters({
  s,
  children,
}: {
  s: Story;
  children: React.ReactNode;
}) {
  const [letterRead, unlockStory] = useState(false);
  const [treeDone, unlockAfterTree] = useState(false);
  const [viewedMemories, markMemory] = useState<number[]>([]);
  const cue = useCue();
  const [opened, mark] = useState<number[]>([]);
  const [found, remember] = useState<number[]>([]);
  const [wish, grant] = useState(false);
  const memoriesDone = viewedMemories.length >= s.memories.length;
  useEffect(() => {
    document.getElementById("Beginning")?.focus({ preventScroll: true });
  }, []);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (pending.current) clearTimeout(pending.current);
    },
    [],
  );
  const [view, showView] = useState<View | null>(null),
    [active, select] = useState("");
  function set(v: View | null) {
    if (pending.current) clearTimeout(pending.current);
    showView(v);
  }
  const reduced = useReducedMotion();
  const { scrollY } = useScroll(),
    y = useTransform(scrollY, [0, 1200], [0, 310]);
  function reveal(btn: HTMLButtonElement, id: string, v: View) {
    if (active || view) return;
    select(id);
    if (id.startsWith("orb")) {
      cue("star");
      const i = Number(id.slice(3));
      remember((old) => (old.includes(i) ? old : [...old, i]));
    } else if (id === "letter") cue("paper");
    else {
      cue("gift");
      mark((old) => (old.includes(Number(id)) ? old : [...old, Number(id)]));
    }

    const r = btn.getBoundingClientRect();
    burst(r.x + r.width / 2, r.y + r.height / 2);
    pending.current = setTimeout(
      () => set(v),
      reduced ? 0 : id === "letter" ? 680 : 410,
    );
  }
  return (
    <>
      <section
        id="Beginning"

        tabIndex={-1}
        className="hero"
      >
        <motion.div className="absolute inset-0" style={{ y: reduced ? 0 : y }}>
          <Image
            fill
            unoptimized
            loading="eager"
            src={s.hero.image}
            alt=""
            className="object-cover"
            style={{ objectPosition: "50% 48%" }}
          />
        </motion.div>

        <motion.div
          className="relative couple"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <small>{s.hero.title}</small>
          <h1>
            {s.coupleNames.first} <em>&</em> {s.coupleNames.second}
          </h1>
          <p>{s.hero.line}</p>
          <small className="dateline">
            Together since {date(s.relationshipStartDate)}
          </small>
        </motion.div>
        <a className="down" href="#Letter">
          Scroll to explore
          <ArrowDown />
        </a>
      </section>
      <section tabIndex={-1} id="Letter" className="light">
        <Image
          className="stationery"
          src={s.stationery}
          fill
          sizes="100vw"
          alt=""
        />
        <Heading n="01">A letter for you</Heading>
        <button
          aria-label={"Open letter, " + s.letter.title}
          className={"envelope " + (active === "letter" ? "opened" : "")}
          onClick={(e) => reveal(e.currentTarget, "letter", "letter")}
        >
          <i>{s.letter.title}</i>
          <b />
          <span>
            <Heart />
          </span>
        </button>
        <div className="letterPrompt" aria-live="polite">
          {letterRead ? (
            <a href="#Tree" className="continueStory">
              Continue our story <ArrowDown size={18} />
            </a>
          ) : (
            <small>Tap the seal to read</small>
          )}
        </div>
      </section>
      {letterRead && (
        <>
          <MemoryTree
            s={s}
            active={active}
            found={found}
            unlocked={treeDone}
            onComplete={() => unlockAfterTree(true)}
            onStar={() => {
              cue("star");
              set({
                gift: { title: "A wish on the star", message: s.treeNote },
              });
            }}
            onOpen={(btn, index, photos) =>
              reveal(btn, "orb" + index, { photos, index })
            }
          />
          {treeDone && (
            <>
              <section tabIndex={-1} id="Memories" className="light">
            <Heading n="03">Our memories</Heading>
            <p className="asideText">Pick up a photograph to read its story.</p>
            <div className="chapterStatus" aria-live="polite">
              <small className="discovered">
                {viewedMemories.length} of {s.memories.length} viewed
              </small>
              <div className="chapterProgress" aria-hidden>
                <span
                  style={{
                    width:
                      (viewedMemories.length / Math.max(1, s.memories.length)) *
                        100 +
                      "%",
                  }}
                />
              </div>
            </div>
            <Album
              count={s.memories.length}
              onVisit={(idx) =>
                markMemory((old) => (old.includes(idx) ? old : [...old, idx]))
              }
            >
              {s.memories.map((p, index) => (
                <motion.button
                  key={index}
                  className={
                    "print" + (viewedMemories.includes(index) ? " viewed" : "")
                  }
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.06 * (index % 3) }}
                  onPointerMove={(e) => {
                    if (!reduced && e.pointerType === "mouse") {
                      const r = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.transform =
                        "perspective(600px) rotateY(" +
                        ((e.clientX - r.left) / r.width - 0.5) * 22 +
                        "deg) rotateX(" +
                        (0.5 - (e.clientY - r.top) / r.height) * 22 +
                        "deg) scale(1.06)";
                    }
                  }}
                  onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
                  onClick={() => {
                    cue("photo");
                    set({ photos: s.memories, index });
                  }}
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-sm">
                    <Image
                      fill
                      unoptimized
                      sizes="(max-width:640px) 85vw, 350px"
                      className="object-cover"
                      style={{ objectPosition: p.position ?? "50% 25%" }}
                      src={p.image}
                      alt={p.alt}
                    />
                  </div>
                  <span className="printCaption">
                    {p.caption}
                    {viewedMemories.includes(index) && (
                      <Check aria-label="Opened" size={14} />
                    )}
                  </span>
                </motion.button>
              ))}
            </Album>
            <div className="chapterPrompt" aria-live="polite">
              {memoriesDone ? (
                <a href="#Timeline" className="continueStory">
                  Continue our story <ArrowDown size={18} />
                </a>
              ) : (
                <small className="chapterLockHint">
                  Browse all {s.memories.length} memories to unlock the next
                  chapter
                </small>
              )}
            </div>
          </section>
          {memoriesDone && (
            <>
          <section tabIndex={-1} id="Timeline">
            <Heading n="04">Our timeline</Heading>
            <div className="events">
              {s.timeline.map(
                (
                  item: {
                    date: string;
                    title: string;
                    description: string;
                    memory?: number;
                    detail?: string;
                  },
                  i,
                ) => {
                  const index = item.memory ?? -1,
                    p = s.memories[index];
                  return (
                    <motion.article
                      key={i}
                      initial={{ opacity: 0, y: 32 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                    >
                      <div>
                        <small>{date(item.date)}</small>
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                        {item.detail && (
                          <details
                            onToggle={(e) => {
                              if (e.currentTarget.open) cue("paper");
                            }}
                          >
                            <summary>One little detail</summary>
                            <p>{item.detail}</p>
                          </details>
                        )}
                      </div>
                      {p && (
                        <button
                          onClick={() => {
                            cue("photo");
                            set({ photos: s.memories, index });
                          }}
                        >
                          <Image
                            fill
                            unoptimized
                            sizes="(max-width:640px) 90vw, 430px"
                            className="object-cover"
                            style={{ objectPosition: p.position ?? "50% 25%" }}
                            src={p.image}
                            alt={p.alt}
                          />
                        </button>
                      )}
                    </motion.article>
                  );
                },
              )}
            </div>
          </section>
          <section tabIndex={-1} className="light" id="Together">
            <Heading n="05">Time together</Heading>
            <Counter start={s.relationshipStartDate} />
          </section>
          <section tabIndex={-1} id="Gifts">
            <Heading n="06">Little surprises</Heading>
            <small aria-live="polite" className="discovered">
              {opened.length} of {s.gifts.length} unwrapped
            </small>
            <div
              className="boxes"
              style={
                {
                  "--wrapping": "url(" + s.wrapping + ")",
                } as React.CSSProperties
              }
            >
              {s.gifts.map((gift, i) => (
                <button
                  key={i}
                  className={
                    (active === String(i) ? "opened" : "") +
                    (opened.includes(i) ? " unwrapped" : "")
                  }
                  onClick={(e) => reveal(e.currentTarget, String(i), { gift })}
                >
                  <span>
                    <b>
                      <i />
                    </b>
                  </span>
                  {gift.title}
                  {opened.includes(i) && (
                    <Check aria-label="Opened" size={17} />
                  )}
                </button>
              ))}
            </div>
            {opened.length === s.gifts.length && (
              <button
                className="textLink extraGift"
                onClick={() => {
                  cue("star");
                  set({
                    gift: { title: "A little extra", message: s.giftNote },
                  });
                }}
              >
                One last note <Heart size={16} />
              </button>
            )}
          </section>
          <section id="Finale" tabIndex={-1} className={wish ? "wished" : ""}>
            <Image
              src={s.final.background}
              className="nightSky"
              fill
              alt=""
              sizes="100vw"
            />
            <div className="constellation" aria-hidden>
              {Array.from({ length: 32 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: ((i * 39) % 100) + "%",
                    top: ((i * 73) % 100) + "%",
                    animationDelay: i * 0.033 + "s",
                  }}
                >
                  ✦
                </i>
              ))}
            </div>
            <motion.button
              className="lastPhoto"
              initial={{ opacity: 0, rotate: -6 }}
              whileInView={{ opacity: 1, rotate: 0 }}
              onClick={() => {
                cue("photo");
                set({
                  photos: [
                    {
                      ...s.final,
                      caption: s.final.signature,
                      story: s.final.message,
                    },
                  ],
                  index: 0,
                });
              }}
            >
              <Image
                fill
                unoptimized
                sizes="400px"
                className="object-cover"
                style={{ objectPosition: s.final.position ?? "50% 22%" }}
                src={s.final.image}
                alt={s.final.alt}
              />
            </motion.button>
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              onViewportEnter={() =>
                burst(innerWidth / 2, innerHeight * 0.8, 66)
              }
            >
              {s.final.message}
            </motion.h2>
            <em>
              {s.final.signature}, {s.coupleNames.first}
            </em>
            <button
              className="wishButton"
              aria-expanded={wish}
              onClick={(e) => {
                cue("star");
                grant(!wish);
                if (!wish) {
                  const r = e.currentTarget.getBoundingClientRect();
                  burst(r.x + r.width / 2, r.top, 52);
                }
              }}
            >
              <Sparkles size={17} />
              {wish ? "Fold the note" : "Make a wish"}
            </button>
            <AnimatePresence>
              {wish && (
                <motion.p
                  className="wishText"
                  role="status"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {s.final.wish}
                </motion.p>
              )}
            </AnimatePresence>
            <a href="#Beginning" aria-label="Back to beginning">
              <ArrowUp />
            </a>
          </section>
            </>
          )}
            </>
          )}
          {children}
        </>
      )}
      <AnimatePresence>
        {view && (
          <Modal
            view={view}
            s={s}
            onPhotoView={(idx) => {
              if (
                view !== "letter" &&
                "photos" in view &&
                view.photos === s.memories
              ) {
                markMemory((old) => (old.includes(idx) ? old : [...old, idx]));
              }
            }}
            close={() => {
              if (view === "letter") unlockStory(true);
              set(null);
              select("");
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
