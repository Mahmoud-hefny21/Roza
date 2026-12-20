import { motion } from "framer-motion";
export function TreeLights() {
  return (
    <div aria-hidden className="lights">
      {Array.from({ length: 48 }, (_, i) => {
        const top = (i * 47) % 101;
        return (
          <i
            key={i}
            style={{
              left: 50 + (((i * 17) % 91) / 100 - 0.45) * top + "%",
              top: top + "%",
              animationDelay: -i * 0.61 + "s",
              animationDuration: 1 + (i % 3) + "s",
            }}
          >
            ✦
          </i>
        );
      })}
    </div>
  );
}
export function burst(x: number, y: number, count = 32) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  for (let i = 0; i < count; i++) {
    const a = document.createElement("span");
    a.className = "spark";
    a.ariaHidden = "true";
    a.textContent = i % 3 ? "♥" : "✦";
    a.style.left = x + "px";
    a.style.top = y + "px";
    document.body.append(a);
    const d = count === 1 ? 22 : 270;
    a.animate(
      [
        { transform: "scale(1)", opacity: 1 },
        {
          transform:
            "translate(" +
            (Math.random() - 0.5) * d * 2 +
            "px," +
            -Math.random() * d +
            "px) rotate(95deg) scale(.2)",
          opacity: 0,
        },
      ],
      { duration: count === 1 ? 540 : 1200, easing: "ease-out" },
    ).onfinish = () => a.remove();
  }
}
export function Heading({
  n,
  children,
}: {
  n: string;
  children: React.ReactNode;
}) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <small>Chapter {n}</small>
      <h2>{children}</h2>
    </motion.header>
  );
}
