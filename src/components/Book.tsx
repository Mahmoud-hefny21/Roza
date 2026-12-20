"use client";
import { useState, useEffect } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { Heart, Mail } from "lucide-react";
import type { Story } from "../data/site-content";
import dynamic from "next/dynamic";
import { Soundscape, useCue } from "./Sound";
import { useScroll, useMotionValue, useSpring } from "framer-motion";
const loadStory = () => import("./Chapters");
const Chapters = dynamic(loadStory, {
  loading: () => (
    <div className="loading" role="status">
      <Heart />
      Opening…
    </div>
  ),
});
import Password from "./Password";
import Snowfall from "./Snowfall";
import { burst } from "./Effects";

function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden
      className="reading"
      style={{ scaleX: scrollYProgress }}
    />
  );
}
type Props = {
  content: Story | null;
  hints: string[];
  intro: Pick<Story["hero"], "title" | "subtitle" | "cover" | "portrait"> & {
    initials: [string, string];
  };
  unlock: (p: string) => Promise<Story | null>;
};
type PagesProps = Omit<Props, "unlock"> & {
  unlock: (p: string) => Promise<boolean>;
};
export default function Book(props: Props) {
  const [story, setStory] = useState<Story | null>(props.content);
  return (
    <MotionConfig reducedMotion="user">
      <Snowfall />
      <Soundscape track={story?.music}>
        <Pages
          {...props}
          content={story}
          unlock={async (p) => {
            const unlocked = await props.unlock(p);
            if (unlocked) setStory(unlocked);
            return Boolean(unlocked);
          }}
        />
      </Soundscape>
    </MotionConfig>
  );
}
function Pages({ content: s, intro, unlock, hints }: PagesProps) {
  const cue = useCue();
  const [secret, reveal] = useState(false);
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const dx = useSpring(x, { stiffness: 80, damping: 24 }),
    dy = useSpring(y, { stiffness: 80, damping: 24 });
  const [opened, open] = useState(false),
    [gate, prompt] = useState(false);
  function enter() {
    cue("open");
    prompt(false);
    open(true);
  }
  const reduce = useReducedMotion();
  const words = intro.title.split(" "),
    last = words.pop();
  useEffect(() => {
    if (reduce || !matchMedia("(pointer:fine)").matches) return;
    let then = 0;
    function trail(e: PointerEvent) {
      if (performance.now() - then > 95) {
        then = performance.now();
        burst(e.clientX, e.clientY, 1);
      }
    }
    window.addEventListener("pointermove", trail);
    return () => window.removeEventListener("pointermove", trail);
  }, [reduce]);
  return (
    <AnimatePresence mode="wait">
      {!opened || !s ? (
        <motion.main
          key="cover"
          className="cover"
          onPointerMove={(e) => {
            if (!reduce && e.pointerType === "mouse") {
              x.set((0.5 - e.clientX / innerWidth) * 18);
              y.set((0.5 - e.clientY / innerHeight) * 12);
            }
          }}
          exit={{ opacity: 0, scale: reduce ? 1 : 1.09 }}
          transition={{ duration: 0.42 }}
        >
          <motion.picture className="vista" style={{ x: dx, y: dy }}>
            <source media="(max-aspect-ratio: 4/5)" srcSet={intro.portrait} />
            <img src={intro.cover} alt="" fetchPriority="high" />
          </motion.picture>
          <div className="halo" aria-hidden />
          <div className="monogram">
            {intro.initials[0]}
            <span>&</span>
            {intro.initials[1]}
          </div>
          <div className="front">
            <div className="flourish">
              {s ? (
                <button
                  type="button"
                  className="heartKey"
                  aria-label="A hidden note"
                  aria-expanded={secret}
                  onClick={() => {
                    reveal(!secret);
                    cue("star");
                  }}
                >
                  <Heart fill="currentColor" strokeWidth={1} />
                </button>
              ) : (
                <Heart fill="currentColor" />
              )}
            </div>
            <h1 className={intro.title.length > 18 ? "long" : ""}>
              {words.map((w, i) => (
                <span key={i} style={{ animationDelay: i * 0.09 + "s" }}>
                  {w}{" "}
                </span>
              ))}
              <em>{last}</em>
            </h1>
            <p
              aria-live="polite"
              key={String(secret)}
              className={secret ? "hiddenNote" : ""}
            >
              {secret && s ? s.coverNote : intro.subtitle}
            </p>
            <button
              onClick={() => (s ? enter() : prompt(true))}
              className="cta"
              onPointerEnter={() => {
                if (s) void loadStory();
              }}
              onFocus={() => {
                if (s) void loadStory();
              }}
              onPointerMove={(e) => {
                if (!reduce && e.pointerType === "mouse") {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.translate =
                    (e.clientX - r.left - r.width / 2) * 0.08 +
                    "px " +
                    (e.clientY - r.top - r.height / 2) * 0.16 +
                    "px";
                }
              }}
              onPointerLeave={(e) => (e.currentTarget.style.translate = "")}
            >
              <Mail size={20} strokeWidth={1.5} />
              Open Our Story
            </button>
          </div>
          <AnimatePresence>
            {gate && (
              <Password
                hints={hints}
                unlock={unlock}
                enter={enter}
                close={() => prompt(false)}
              />
            )}
          </AnimatePresence>
        </motion.main>
      ) : (
        <motion.main
          key="story"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Chapters s={s}>
            <ReadingProgress />
          </Chapters>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
