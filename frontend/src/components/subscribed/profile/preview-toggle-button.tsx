"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { tw } from "@/lib/utils";

type PreviewToggleButtonProps = {
  active: boolean;
  onToggle: () => void;
  className?: string;
};

const styles = {
  icon: tw("size-3.5"),
};

export const PreviewToggleButton = ({
  active,
  onToggle,
  className,
}: PreviewToggleButtonProps) => (
  <Button
    type="button"
    variant={active ? "secondary" : "ghost"}
    size="icon-sm"
    className={className}
    aria-label={active ? "Hide preview" : "Show preview"}
    onClick={onToggle}
  >
    {active ? (
      <EyeOffIcon className={styles.icon} />
    ) : (
      <EyeIcon className={styles.icon} />
    )}
  </Button>
);
