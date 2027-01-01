import React from "react";
import { LanguageProvider } from "@/components/LanguageProvider";
import WorkspaceShell from "@/components/WorkspaceShell";
import "./workspace.css";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <WorkspaceShell>{children}</WorkspaceShell>
    </LanguageProvider>
  );
}
