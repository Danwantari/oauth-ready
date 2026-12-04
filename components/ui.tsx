import React from "react";
import { StepOwner, ClaimStatus, Confidence } from "@/lib/types";

export function Meter({ effort }: { effort: number }) {
  const hot = effort >= 4;
  return (
    <span className={`meter${hot ? " hot" : ""}`} title={`Effort ${effort} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={i <= effort ? "on" : ""} />
      ))}
    </span>
  );
}

export function WaitScale({ score, label }: { score: number; label: string }) {
  const ticks = [
    { at: 2, t: "minutes" },
    { at: 22, t: "hours" },
    { at: 45, t: "days" },
    { at: 70, t: "weeks" },
    { at: 96, t: "months" },
  ];
  return (
    <div>
      <div style={{ position: "relative", padding: "8px 0 2px" }}>
        <div className="waitscale" />
        <div className="waitdot" style={{ left: `${score}%` }} title={label} />
      </div>
      <div style={{ position: "relative", height: 18, marginTop: 2 }}>
        {ticks.map((x) => (
          <span key={x.t} className="mono" style={{ position: "absolute", left: `${x.at}%`, transform: "translateX(-50%)", fontSize: 10.5, color: "var(--ink-2)" }}>
            {x.t}
          </span>
        ))}
      </div>
    </div>
  );
}

export function OwnerChip({ owner }: { owner: StepOwner }) {
  const text = owner === "agent" ? "agent can do" : owner === "you" ? "you do this" : "shared";
  return <span className={`chip ${owner}`}>{text}</span>;
}

export function StatusChip({ status }: { status: ClaimStatus }) {
  return <span className={`chip ${status}`}>{status}</span>;
}

export function ConfChip({ c }: { c: Confidence }) {
  const text = c === "docs" ? "from docs" : c === "developers" ? "from developer reports" : "not sure";
  const cls = c === "docs" ? "verified" : c === "developers" ? "learned" : "unverified";
  return <span className={`chip ${cls}`}>{text}</span>;
}
