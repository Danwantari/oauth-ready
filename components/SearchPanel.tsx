"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SearchPanel() {
  const [q, setQ] = useState("");
  const router = useRouter();
  return (
    <form
      style={{ display: "flex", gap: 10, marginTop: 26, maxWidth: 640 }}
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/generate?q=${encodeURIComponent(q.trim())}`);
      }}
    >
      <input
        className="q"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Not in the library? Type an app name or website - e.g. Salesforce or calendly.com"
      />
      <button className="btn" type="submit">Research it</button>
    </form>
  );
}
