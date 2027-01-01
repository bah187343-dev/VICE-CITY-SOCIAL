"use client";

import Link from "next/link";

export default function Topbar() {
  return (
    <header className="vc-topbar">
      <Link href="/dashboard" className="vc-topbar-brand">
        <span className="vc-brand-mark">V</span>
        <span>VICE CITY</span>
      </Link>

      <div className="vc-topbar-status">
        <span className="vc-status-dot" />
        <span>YOUR SOCIAL SPACE</span>
      </div>
    </header>
  );
}