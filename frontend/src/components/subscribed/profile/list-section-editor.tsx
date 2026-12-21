"use client";

import { EyeIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { ListSection } from "@/types/profile";
import { tw } from "@/lib/utils";

import {
  iconButtonClass,
  previewBoxClass,
  previewLabelClass,
} from "./editor-field-styles";
import { renderMarkdownLite } from "./markdown-lite";
import { PreviewToggleButton } from "./preview-toggle-button";
import { RichTextField } from "./rich-text-field";

type ListSectionEditorProps = {
  section: ListSection;
  onChange: (section: ListSection) => void;
};

const styles = {
  layoutRow: tw("mb-3 flex items-center gap-2"),
  layoutLabel: tw("text-xs font-medium text-muted-foreground"),
  previewToggle: tw("ml-auto"),
  preview: tw(`${previewBoxClass} mb-3 [&_p]:inline`),
  previewLabel: previewLabelClass,
  itemRow: tw("mt-3 flex items-start gap-2 first:mt-0"),
  field: tw("flex-1"),
  iconButton: iconButtonClass,
  addButton: tw("mt-3"),
};

export const ListSectionEditor = ({
  section,
  onChange,
}: ListSectionEditorProps) => {
  // Items have no stable id in the data model, but a plain array index as a
  // React key lets a RichTextField's internal state (manual-resize height,
  // preview toggle) get reused by the wrong item once a removal shifts
  // indices. This tracks a client-side-only id per item, kept in sync by
  // addItem/removeItem (the only places this component changes length).
  const [keys, setKeys] = useState<string[]>(() =>
    section.items.map(() => crypto.randomUUID()),
  );
  const [showPreview, setShowPreview] = useState(false);

  const updateItem = (index: number, value: string) => {
    onChange({
      ...section,
      items: section.items.map((item, i) => (i === index ? value : item)),
    });
  };

  const addItem = () => {
    setKeys((prev) => [...prev, crypto.randomUUID()]);
    onChange({ ...section, items: [...section.items, ""] });
  };

  const removeItem = (index: number) => {
    setKeys((prev) => prev.filter((_, i) => i !== index));
    onChange({
      ...section,
      items: section.items.filter((_, i) => i !== index),
    });
  };

  const setLayout = (layout: ListSection["layout"]) => {
    onChange({ ...section, layout });
  };

  return (
    <>
      <div className={styles.layoutRow}>
        <span className={styles.layoutLabel}>Layout</span>
        <Button
          type="button"
          variant={section.layout === "vertical" ? "default" : "outline"}
          size="sm"
          onClick={() => setLayout("vertical")}
        >
          Vertical
        </Button>
        <Button
          type="button"
          variant={section.layout === "horizontal" ? "default" : "outline"}
          size="sm"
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
          <span
            dangerouslySetInnerHTML={{
              __html: section.items
                .filter(Boolean)
                .map((item) => renderMarkdownLite(item))
                .join('<span class="mx-1.5 text-muted-foreground">•</span>'),
            }}
          />
        </div>
      )}

      {section.items.map((item, index) => (
        <div key={keys[index] ?? index} className={styles.itemRow}>
          <div className={styles.field}>
            <RichTextField
              value={item}
              onChange={(value) => updateItem(index, value)}
            />
          </div>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Remove item"
            onClick={() => removeItem(index)}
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
        onClick={addItem}
      >
        Add item
      </Button>
    </>
  );
};
