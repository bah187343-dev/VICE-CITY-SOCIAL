"use client";

import { Crown } from "lucide-react";
import { Button } from "./Button";
import type { PremiumButtonProps } from "./button.types";

export function PremiumButton({ children, leftIcon = <Crown />, size = "lg", ...rest }: PremiumButtonProps) {
  return (
    <Button {...rest} size={size} leftIcon={leftIcon} variant="premium">
      {children ?? "VICE CITY PREMIUM"}
    </Button>
  );
}
