"use client";

import { Button } from "./Button";
import { IconButton } from "./IconButton";
import type { FloatingActionButtonProps } from "./button.types";

export function FloatingActionButton({
  position = "bottom-right", extended = false, className = "",
  size = "lg", variant = "primary", icon, label, ...rest
}: FloatingActionButtonProps) {
  const shared = { ...rest, size, variant, className: `vc-fab vc-fab--${position} ${className}` };
  return extended
    ? <Button {...shared} leftIcon={icon}>{label}</Button>
    : <IconButton {...shared} icon={icon} label={label} />;
}
