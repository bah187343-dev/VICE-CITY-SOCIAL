"use client";

import React from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import MobileNavigation from "./MobileNavigation";

export default function WorkspaceShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="vc-workspace">
      <Topbar />

      <div className="vc-workspace-layout">
        <Sidebar />

        <main className="vc-workspace-main">
          {children}
        </main>
      </div>

      <MobileNavigation />
    </div>
  );
}