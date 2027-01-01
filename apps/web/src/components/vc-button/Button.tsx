"use client";

import { useState, type MouseEvent } from "react";
import { LoaderCircle } from "lucide-react";
import type { ButtonProps } from "./button.types";

export function Button(props: ButtonProps) {
  const {
    variant = "primary", size = "md", leftIcon, rightIcon,
    loading = false, loadingText, fullWidth = false,
    children, className, disabled, onClick, type = "button", ...rest
  } = props;
  const [ripple, setRipple] = useState<{ id: number; x: number; y: number } | null>(null);

  const hasText = children != null && typeof children !== "boolean" && children !== "";
  const swapText = loading && Boolean(loadingText);
  const spinner = <LoaderCircle className="vc-btn__spinner" aria-hidden="true" />;

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    // aria-disabled garde le focus ; on bloque aussi l’envoi du formulaire.
    if (loading) {
      event.preventDefault();
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const keyboard = event.detail === 0;
    const x = keyboard ? box.width / 2 : event.clientX - box.left;
    const y = keyboard ? box.height / 2 : event.clientY - box.top;
    setRipple((previous) => ({ id: (previous?.id ?? 0) + 1, x, y }));
    onClick?.(event);
  }

  const classes = [
    "vc-btn", `vc-btn--${variant}`, `vc-btn--${size}`,
    !hasText && !swapText && "vc-btn--icon",
    fullWidth && "vc-btn--full",
    className,
  ].filter(Boolean).join(" ");

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
    >
      {swapText ? (
        <span className="vc-btn__content">{spinner}<span>{loadingText}</span></span>
      ) : (
        <>
          {/* Le contenu reste en place : aucun saut de largeur. */}
          <span className={`vc-btn__content${loading ? " vc-btn__content--hidden" : ""}`}>
            {leftIcon && <span className="vc-btn__icon" aria-hidden="true">{leftIcon}</span>}
            {hasText && <span>{children}</span>}
            {rightIcon && <span className="vc-btn__icon" aria-hidden="true">{rightIcon}</span>}
          </span>
          {loading && <span className="vc-btn__overlay">{spinner}</span>}
        </>
      )}
      {ripple && (
        <span
          key={ripple.id}
          className="vc-btn__ripple"
          style={{ left: ripple.x, top: ripple.y }}
          onAnimationEnd={() => setRipple(null)}
          aria-hidden="true"
        />
      )}
    </button>
  );
}
