"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  SeparatorHorizontalIcon,
  SparklesIcon,
  Trash2Icon,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn, tw } from "@/lib/utils";

import { underlineFieldClass } from "./editor-field-styles";

type SectionShellProps = {
  title: string;
  number: number;
  accentColor: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
  // Omitted for Entries sections — each entry has its own page-break toggle
  // instead (see entries-section-editor.tsx), since an entry carries its
  // own title, unlike this section-level one.
  forcePageBreak?: boolean;
  onRename: (title: string) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  onToggleForcePageBreak?: () => void;
  renderAiPanel: (props: { onClose: () => void }) => ReactNode;
  children: ReactNode;
};

const styles = {
  card: tw("rounded-xl border bg-card p-5 shadow-sm"),
  head: tw("flex items-center gap-2.5"),
  eyebrow: tw("shrink-0 text-xs font-bold tracking-wide uppercase"),
  titleInput: tw(
    `w-full max-w-56 ${underlineFieldClass} pr-0 pl-1 text-sm font-semibold`,
  ),
  controls: tw(
    "ml-auto flex shrink-0 items-center gap-0.5 text-muted-foreground",
  ),
  iconButton: tw(
    "flex size-7 cursor-pointer items-center justify-center rounded-md hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-30",
  ),
  iconButtonActive: tw("bg-muted text-foreground"),
  // Has a visible text label, unlike its icon-only siblings — deliberately,
  // since the icon alone went unnoticed (this is an easy-to-miss option).
  labeledButton: tw(
    "flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-xs whitespace-nowrap hover:bg-muted hover:text-foreground",
  ),
  divider: tw("mt-3.5 mb-1 h-px bg-border"),
  body: tw("mt-3"),
};

export const SectionShell = ({
  title,
  number,
  accentColor,
  canMoveUp,
  canMoveDown,
  forcePageBreak,
  onRename,
  onMoveUp,
  onMoveDown,
  onRemove,
  onToggleForcePageBreak,
  renderAiPanel,
  children,
}: SectionShellProps) => {
  const [askAiOpen, setAskAiOpen] = useState(false);

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <span className={styles.eyebrow} style={{ color: accentColor }}>
          {String(number).padStart(2, "0")}
        </span>
        <Input
          className={styles.titleInput}
          style={{ color: accentColor }}
          value={title}
          onChange={(e) => onRename(e.target.value)}
          aria-label="Section title"
        />
        <div className={styles.controls}>
          <button
            type="button"
            className={cn(
              styles.iconButton,
              askAiOpen && styles.iconButtonActive,
            )}
            aria-label="Ask AI about this section"
            title="Ask AI about this section"
            onClick={() => setAskAiOpen((current) => !current)}
          >
            <SparklesIcon className="size-3.5 text-primary" />
          </button>
          {onToggleForcePageBreak && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    className={cn(
                      styles.labeledButton,
                      forcePageBreak && styles.iconButtonActive,
                    )}
                    aria-label="Start this section on a new page"
                    onClick={onToggleForcePageBreak}
                  >
                    <SeparatorHorizontalIcon className="size-3.5" />
                    Page break
                  </button>
                }
              />
              <TooltipContent>Start this section on a new page</TooltipContent>
            </Tooltip>
          )}
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Move section up"
            disabled={!canMoveUp}
            onClick={onMoveUp}
          >
            <ArrowUpIcon className="size-3.5" />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Move section down"
            disabled={!canMoveDown}
            onClick={onMoveDown}
          >
            <ArrowDownIcon className="size-3.5" />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Remove section"
            onClick={onRemove}
          >
            <Trash2Icon className="size-3.5" />
          </button>
        </div>
      </div>
      <div className={styles.divider} />

      {askAiOpen && renderAiPanel({ onClose: () => setAskAiOpen(false) })}

      <div className={styles.body}>{children}</div>
    </div>
  );
};
