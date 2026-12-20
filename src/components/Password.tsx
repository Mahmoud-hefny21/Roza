import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Heart, KeyRound, X } from "lucide-react";
import { motion } from "framer-motion";

const replies = [
  "Nope! Even the snowman shook his head.",
  "Nice try. The mistletoe says try again.",
  "Wrong key, right person. One more go?",
  "Santa checked twice. Still a no.",
  "The elves are rooting for you. Keep going!",
  "That one almost charmed the lock.",
];

export default function Password({
  hints,
  unlock,
  enter,
  close,
}: {
  hints: string[];
  unlock: (value: string) => Promise<boolean>;
  enter: () => void;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    field = useRef<HTMLInputElement>(null);
  const [peek, show] = useState(false),
    [busy, wait] = useState(false),
    [attempts, count] = useState(0),
    [offline, fail] = useState(false),
    [win, celebrate] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    field.current?.focus();
    return () => el.close();
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const input = field.current;
    if (!input || busy) return;
    wait(true);
    fail(false);
    try {
      if (await unlock(input.value)) {
        celebrate(true);
        input.blur();
        setTimeout(enter, 560);
        return;
      }
      count((n) => n + 1);
      input.focus();
      input.select();
    } catch {
      fail(true);
    }
    wait(false);
  }
  return (
    <motion.dialog
      className="gate"
      ref={ref}
      aria-labelledby="gateTitle"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) close();
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
    >
      <motion.form
        className="lockCard paper"
        initial={{ y: 22, scale: 0.94 }}
        animate={{ y: 0, scale: 1 }}
        onSubmit={submit}
      >
        <button
          className="leaveGate"
          type="button"
          aria-label="Back to cover"
          disabled={busy}
          onClick={close}
        >
          <X size={19} />
        </button>
        <svg
          aria-hidden
          key={attempts}
          className={attempts && !win ? "mascot wobble" : "mascot"}
          viewBox="0 0 120 106"
        >
          <path
            d={
              win
                ? "M35 53V29a23 23 0 0 1 46 0"
                : "M36 55V32a24 24 0 0 1 48 0V55"
            }
            fill="none"
            stroke="#bb8548"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M60 101C47 94 9 72 9 47C9 18 43 14 60 35C77 14 111 18 111 47C111 72 73 94 60 101"
            fill="#951939"
            stroke="#680d27"
            strokeWidth="2"
          />
          <path
            d="M19 45Q22 28 39 30"
            fill="none"
            stroke="#d5586a"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <g fill="#ed7184">
            <ellipse cx="33" cy="66" rx="7" ry="4" />
            <ellipse cx="87" cy="66" rx="7" ry="4" />
          </g>
          <g
            stroke="#fff5e8"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          >
            <path
              d={
                peek || win
                  ? "M37 57q5 -7 10 0M73 57q5 -7 10 0"
                  : attempts % 2
                    ? "M38 52l8 4 -8 4M82 52l-8 4 8 4"
                    : "M42 53v5M78 53v5"
              }
            />
            <path
              d={attempts % 2 && !win ? "M55 71q5 -6 10 0" : "M54 66q6 8 12 0"}
            />
          </g>
        </svg>
        <h2 id="gateTitle">{win ? "It’s you!" : "Psst… password?"}</h2>
        <p role={attempts || offline ? "alert" : "status"}>
          {win
            ? "My favorite person gets the key."
            : offline
              ? "Couldn’t connect. Please try again."
              : attempts
                ? replies[(attempts - 1) % replies.length]
                : "Only my favorite person knows this one."}
        </p>
        <div className="keyField">
          <KeyRound size={18} />
          <input
            ref={field}
            required
            type={peek ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            placeholder="Our secret password"
            aria-label="Story password"
            readOnly={busy}
            aria-invalid={attempts > 0 && !win}
            onChange={() => fail(false)}
          />
          <button
            type="button"
            aria-label={peek ? "Hide password" : "Show password"}
            onClick={() => show(!peek)}
          >
            {peek ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>
        <button className="unlock" disabled={busy}>
          <Heart size={17} fill="currentColor" />
          {win
            ? "Welcome in"
            : busy
              ? "Checking…"
              : attempts
                ? "Try again"
                : "Unlock our story"}
        </button>
        {hints.length > 0 && (
          <details>
            <summary>Need a hint?</summary>
            {hints.slice(0, attempts + 1).map((h) => (
              <p key={h}>{h}</p>
            ))}
          </details>
        )}
      </motion.form>
    </motion.dialog>
  );
}
