"use client";

import { useRef, useState } from "react";
import { Button } from "./Button";
import type { AsyncButtonProps } from "./button.types";

/** Loading automatique pendant la promesse, sans double clic. */
export function AsyncButton({ onAction, onError = console.error, loading, ...rest }: AsyncButtonProps) {
  const [pending, setPending] = useState(false);
  const lock = useRef(false);

  async function run() {
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    try {
      await onAction();
    } catch (error) {
      onError(error);
    } finally {
      lock.current = false;
      setPending(false);
    }
  }

  return <Button {...rest} loading={pending || loading} onClick={run} />;
}
