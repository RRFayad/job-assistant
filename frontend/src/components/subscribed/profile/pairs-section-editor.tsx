"use client";

import { EyeIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PairsSection } from "@/types/profile";
import { tw } from "@/lib/utils";

import {
  bareInputClass,
  iconButtonClass,
  previewBoxClass,
  previewLabelClass,
} from "./editor-field-styles";
import { PreviewToggleButton } from "./preview-toggle-button";

type Pair = PairsSection["pairs"][number];

type PairsSectionEditorProps = {
  section: PairsSection;
  onChange: (section: PairsSection) => void;
};

const styles = {
  layoutRow: tw("mb-3 flex items-center gap-2"),
  layoutLabel: tw("text-xs font-medium text-muted-foreground"),
  previewToggle: tw("ml-auto"),
  preview: tw(`${previewBoxClass} mb-3`),
  previewLabel: previewLabelClass,
  previewDivider: tw("mx-1.5 text-muted-foreground"),
  pairRow: tw("mt-2 flex items-center gap-2 first:mt-0"),
  bareInput: bareInputClass,
  iconButton: iconButtonClass,
  addButton: tw("mt-3"),
};

const createPair = (): Pair => ({
  id: crypto.randomUUID(),
  left: "",
  right: "",
});

export const PairsSectionEditor = ({
  section,
  onChange,
}: PairsSectionEditorProps) => {
  const [showPreview, setShowPreview] = useState(false);

  const updatePair = (id: string, patch: Partial<Pair>) => {
    onChange({
      ...section,
      pairs: section.pairs.map((pair) =>
        pair.id === id ? { ...pair, ...patch } : pair,
      ),
    });
  };

  const addPair = () => {
    onChange({ ...section, pairs: [...section.pairs, createPair()] });
  };

  const removePair = (id: string) => {
    onChange({
      ...section,
      pairs: section.pairs.filter((pair) => pair.id !== id),
    });
  };

  const setLayout = (layout: PairsSection["layout"]) => {
    onChange({ ...section, layout });
  };

  return (
    <>
      <div className={styles.layoutRow}>
        <span className={styles.layoutLabel}>Layout</span>
        <Button
          type="button"
          size="sm"
          variant={section.layout === "vertical" ? "default" : "outline"}
          onClick={() => setLayout("vertical")}
        >
          Vertical
        </Button>
        <Button
          type="button"
          size="sm"
          variant={section.layout === "horizontal" ? "default" : "outline"}
          onClick={() => setLayout("horizontal")}
        >
          Horizontal
        </Button>
        {section.layout === "horizontal" && (
          <PreviewToggleButton
            active={showPreview}
            onToggle={() => setShowPreview((prev) => !prev)}
            className={styles.previewToggle}
          />
        )}
      </div>

      {section.layout === "horizontal" && showPreview && (
        <div className={styles.preview}>
          <p className={styles.previewLabel}>
            <EyeIcon className="size-3" />
            Export preview
          </p>
          {section.pairs
            .filter((pair) => pair.left || pair.right)
            .map((pair, index) => (
              <span key={pair.id}>
                {index > 0 && <span className={styles.previewDivider}>•</span>}
                {pair.left}: {pair.right}
              </span>
            ))}
        </div>
      )}

      {section.pairs.map((pair) => (
        <div key={pair.id} className={styles.pairRow}>
          <Input
            aria-label="Label"
            className={styles.bareInput}
            placeholder="Label"
            value={pair.left}
            onChange={(e) => updatePair(pair.id, { left: e.target.value })}
          />
          <Input
            aria-label="Value"
            className={styles.bareInput}
            placeholder="Value"
            value={pair.right}
            onChange={(e) => updatePair(pair.id, { right: e.target.value })}
          />
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Remove pair"
            onClick={() => removePair(pair.id)}
          >
            <XIcon className="size-3.5" />
          </button>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className={styles.addButton}
        onClick={addPair}
      >
        Add
      </Button>
    </>
  );
};
