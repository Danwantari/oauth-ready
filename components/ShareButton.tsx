"use client";
import { useState } from "react";

export default function ShareButton() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      className="btn ghost"
      style={{ fontSize: 13 }}
      onClick={() => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
    >
      {copied ? "Link copied" : "Copy link to this guide"}
    </button>
  );
}
