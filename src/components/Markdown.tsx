import type { ReactNode } from "react";
import styles from "./Markdown.module.css";

interface MarkdownProps {
  text: string;
  /** Called with the wikilink target (text before any `|`). Without it, links render as static chips. */
  onWikilink?: (target: string) => void;
  /** Optional renderer for inline `[slug#n]` citation markers. */
  renderCitation?: (id: string, key: string) => ReactNode;
}

const INLINE = /(\[\[[^\]]+\]\]|\*\*[^*]+\*\*|`[^`]+`|\[[a-z0-9][\w.-]*#\d+\])/gi;

function renderInline(
  text: string,
  keyBase: string,
  onWikilink?: (target: string) => void,
  renderCitation?: (id: string, key: string) => ReactNode,
): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    const key = `${keyBase}-${i}`;
    if (part.startsWith("[[") && part.endsWith("]]")) {
      const [target, alias] = part.slice(2, -2).split("|");
      const label = alias ?? target;
      return onWikilink ? (
        <button key={key} type="button" className={styles.wikilink} onClick={() => onWikilink(target.trim())}>
          {label}
        </button>
      ) : (
        <span key={key} className={styles.wikilink}>
          {label}
        </span>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={key}>{part.slice(1, -1)}</code>;
    }
    if (renderCitation && /^\[[a-z0-9][\w.-]*#\d+\]$/i.test(part)) {
      return renderCitation(part.slice(1, -1), key);
    }
    return part;
  });
}

type Block =
  | { kind: "h"; level: number; text: string }
  | { kind: "ul" | "ol"; items: string[] }
  | { kind: "p"; text: string }
  | { kind: "quote"; text: string };

function parse(text: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ kind: "p", text: para.join(" ") });
    para = [];
  };
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    const bullet = /^[-*+]\s+(.*)$/.exec(line);
    const ordered = /^\d+[.)]\s+(.*)$/.exec(line);
    const last = blocks[blocks.length - 1];
    if (!line || line === "---") {
      flush();
    } else if (heading) {
      flush();
      blocks.push({ kind: "h", level: heading[1].length, text: heading[2] });
    } else if (bullet || ordered) {
      flush();
      const kind = bullet ? "ul" : "ol";
      const item = (bullet ?? ordered)![1];
      if (last && last.kind === kind) last.items.push(item);
      else blocks.push({ kind, items: [item] });
    } else if (line.startsWith(">")) {
      flush();
      blocks.push({ kind: "quote", text: line.replace(/^>\s?/, "") });
    } else {
      para.push(line);
    }
  }
  flush();
  return blocks;
}

/** Minimal, safe markdown: builds React nodes only, never injects HTML. */
export default function Markdown({ text, onWikilink, renderCitation }: MarkdownProps) {
  const blocks = parse(text);
  return (
    <div className={styles.md}>
      {blocks.map((b, i) => {
        const k = `b${i}`;
        if (b.kind === "h") {
          const content = renderInline(b.text, k, onWikilink, renderCitation);
          if (b.level === 1) return <h2 key={k} className={styles.h1}>{content}</h2>;
          if (b.level === 2) return <h3 key={k} className={styles.h2}>{content}</h3>;
          return <h4 key={k} className={styles.h3}>{content}</h4>;
        }
        if (b.kind === "ul" || b.kind === "ol") {
          const items = b.items.map((it, j) => (
            <li key={`${k}-${j}`}>{renderInline(it, `${k}-${j}`, onWikilink, renderCitation)}</li>
          ));
          return b.kind === "ul" ? <ul key={k}>{items}</ul> : <ol key={k}>{items}</ol>;
        }
        if (b.kind === "quote") {
          return <blockquote key={k}>{renderInline(b.text, k, onWikilink, renderCitation)}</blockquote>;
        }
        return b.kind === "p" ? <p key={k}>{renderInline(b.text, k, onWikilink, renderCitation)}</p> : null;
      })}
    </div>
  );
}
