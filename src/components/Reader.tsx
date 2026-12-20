import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X, Heart, ChevronLeft, ChevronRight, ArrowDown } from "lucide-react";
import type { Story, Photo } from "../data/site-content";
import { useCue } from "./Sound";
function Letter({ s }: { s: Story }) {
  const reduced = useReducedMotion();
  const [count, write] = useState(0);
  const [more, setMore] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const chars = useMemo(() => Array.from(s.letter.body), [s.letter.body]);
  useEffect(() => {
    if (reduced || count >= chars.length) return;
    const id = setTimeout(() => write(count + 3), 20);
    return () => clearTimeout(id);
  }, [count, chars.length, reduced]);
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    function check() {
      if (!el) return;
      setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 18);
    }
    check();
    el.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      el.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [count, chars.length]);
  function scrollDown() {
    const el = bodyRef.current;
    if (!el) return;
    el.scrollBy({
      top: Math.max(180, el.clientHeight * 0.55),
      behavior: reduced ? "auto" : "smooth",
    });
  }
  return (
    <article className="paper letterPaper">
      <div className="letterScroll" ref={bodyRef}>
        <h3>{s.letter.title}</h3>
        <p dir="auto">
          <span aria-hidden>
            {chars.slice(0, reduced ? undefined : count).join("")}
            {!reduced && (
              <span style={{ visibility: "hidden" }}>
                {chars.slice(count).join("")}
              </span>
            )}
          </span>
          <span className="sr-only">{s.letter.body}</span>
        </p>
        {(reduced || count >= chars.length) && (
          <h3>
            {s.letter.closing} {s.coupleNames.first}
          </h3>
        )}
      </div>
      {more && (
        <div className="letterFade">
          <button
            type="button"
            className="letterScrollHint"
            aria-label="Scroll down to read more"
            onClick={scrollDown}
          >
            <span>Scroll to read</span>
            <ArrowDown size={15} />
          </button>
        </div>
      )}
    </article>
  );
}
export type View =
  | { photos: Photo[]; index: number }
  | { gift: Story["gifts"][number] }
  | "letter";
export function Modal({
  view,
  close,
  s,
  onPhotoView,
}: {
  view: View;
  close: () => void;
  s: Story;
  onPhotoView?: (index: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const photos = view !== "letter" && "photos" in view ? view.photos : [];
  const [index, set] = useState(
    view !== "letter" && "index" in view ? view.index : 0,
  );
  const onPhotoViewRef = useRef(onPhotoView);
  onPhotoViewRef.current = onPhotoView;
  useEffect(() => {
    if (view !== "letter" && "photos" in view) {
      onPhotoViewRef.current?.(index);
    }
  }, [index, view]);
  const photo = photos[index];
  const cue = useCue();
  const [dir, direction] = useState(1);
  const move = (d: number) => {
    if (photos.length < 2) return;
    cue("photo");
    direction(d);
    set((i) => (i + d + photos.length) % photos.length);
  };
  const touch = useRef([0, 0]);

  useEffect(() => {
    const el = ref.current!;
    const opener = document.activeElement;
    document.dispatchEvent(new CustomEvent("story:reader", { detail: true }));
    el.showModal();
    return () => {
      el.close();
      document.dispatchEvent(
        new CustomEvent("story:reader", { detail: false }),
      );
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);
  return (
    <motion.dialog
      aria-label={
        photo
          ? "Photo viewer"
          : view === "letter"
            ? "Love letter"
            : "Gift message"
      }
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      onKeyDown={(e) => {
        if (photos.length && ["ArrowRight", "ArrowLeft"].includes(e.key))
          move(e.key === "ArrowLeft" ? -1 : 1);
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
    >
      <button className="close" aria-label="Close dialog" onClick={close}>
        <X />
      </button>
      <motion.div
        className="popup"
        initial={{ scale: 0.8, y: view === "letter" ? 150 : 40 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 28, stiffness: 260 }}
      >
        {view === "letter" ? (
          <Letter s={s} />
        ) : "gift" in view ? (
          <article className="paper giftNote">
            <Heart className="mx-auto" />
            <h3>{view.gift.title}</h3>
            <p dir="auto">{view.gift.message}</p>
          </article>
        ) : (
          <div
            className="viewer"
            aria-live="polite"
            onTouchStart={(e) => {
              touch.current = [e.touches[0].clientX, e.touches[0].clientY];
            }}
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - touch.current[0],
                dy = e.changedTouches[0].clientY - touch.current[1];
              if (
                !e.touches.length &&
                Math.abs(dx) > 50 &&
                Math.abs(dx) > Math.abs(dy) * 1.5
              )
                move(dx < 0 ? 1 : -1);
            }}
          >
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 36 * dir, scale: 0.975 }}
              transition={{ duration: 0.28 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
            >
              <div className="relative h-[55dvh]">
                <Image
                  fill
                  unoptimized
                  sizes="95vw"
                  className="object-contain"
                  src={photo.image}
                  alt={photo.alt}
                />
              </div>
              <h3>{photo.caption}</h3>
              <p>{photo.story}</p>
            </motion.div>
            {photos.length > 1 && (
              <div className="flex items-center justify-center gap-6">
                <button aria-label="Previous photo" onClick={() => move(-1)}>
                  <ChevronLeft />
                </button>
                {index + 1} / {photos.length}
                <button aria-label="Next photo" onClick={() => move(1)}>
                  <ChevronRight />
                </button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </motion.dialog>
  );
}
