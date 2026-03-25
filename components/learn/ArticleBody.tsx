import type { LearnBlock } from "@/lib/learn/topics";

const h2Class =
  "mt-6 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--terminal-text)] first:mt-0";
const pClass = "mt-3 text-sm leading-relaxed text-[var(--terminal-muted)]";
const ulClass =
  "mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--terminal-muted)]";

export function ArticleBody({ blocks }: { blocks: LearnBlock[] }) {
  return (
    <div className="max-w-2xl">
      {blocks.map((block, i) => {
        if (block.type === "h2") {
          return (
            <h2 key={i} className={h2Class}>
              {block.text}
            </h2>
          );
        }
        if (block.type === "p") {
          return (
            <p key={i} className={pClass}>
              {block.text}
            </p>
          );
        }
        return (
          <ul key={i} className={ulClass}>
            {block.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        );
      })}
    </div>
  );
}
