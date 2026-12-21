"use client";
import Script from "next/script";
import { useState } from "react";
import { Zap } from "lucide-react";

export default function Header() {
  const [status, setStatus] = useState("Connecting…");
  return <header className="border-b border-white/10 bg-black/30">
    <Script src="https://js.puter.com/v2/" strategy="afterInteractive"
      onReady={() => setStatus(typeof window.puter?.ai?.chat === "function" ? "Cloud SDK ready" : "Reload to connect")}
      onError={() => setStatus("Cloud unavailable")} />
    <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-5 py-4">
      <h1 className="flex items-center text-lg font-bold text-white">
        <Zap size={19} className="mr-2 text-cyan-400" />Neural<span className="text-cyan-400">Code</span>
      </h1>
      <span role="status" className="text-xs text-white/70">{status}</span>
    </div>
  </header>;
}
