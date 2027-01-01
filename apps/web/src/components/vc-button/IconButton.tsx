"use client";

import { Button } from "./Button";
import type { IconButtonProps } from "./button.types";

export function IconButton({ icon, label, title, variant = "secondary", ...rest }: IconButtonProps) {
  return <Button {...rest} variant={variant} aria-label={label} title={title ?? label} leftIcon={icon} />;
}
