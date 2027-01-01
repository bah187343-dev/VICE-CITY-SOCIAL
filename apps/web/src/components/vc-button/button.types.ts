import type { ComponentPropsWithRef, ReactNode } from "react";

export type ButtonVariant =
  | "primary" | "secondary" | "outline" | "ghost"
  | "danger" | "success" | "premium";
export type ButtonSize = "sm" | "md" | "lg";

export type ButtonBaseProps = Omit<ComponentPropsWithRef<"button">, "children"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Élément déjà rendu, ex. <Send /> (compatible Server Components). */
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
};

/** Sans texte, aria-label devient obligatoire. */
export type ButtonProps = ButtonBaseProps &
  ({ children: NonNullable<ReactNode> } | { children?: never; "aria-label": string });

export type IconButtonProps = Omit<
  ButtonBaseProps,
  "leftIcon" | "rightIcon" | "loadingText" | "fullWidth" | "aria-label"
> & { icon: ReactNode; label: string };

export type FloatingActionButtonProps = IconButtonProps & {
  position?: "bottom-right" | "bottom-left";
  /** Affiche le libellé à côté de l’icône. */
  extended?: boolean;
};

export type AsyncButtonProps = ButtonProps & {
  onClick?: never;
  onAction: () => void | Promise<unknown>;
  onError?: (error: unknown) => void;
};

export type PremiumButtonProps = Omit<ButtonBaseProps, "variant"> & { children?: ReactNode };
