import { ReactNode } from "react";
import veedIcon from "@/assets/veed-icon.png";

function VeedLogo() {
  return (
    <div className="flex items-center gap-2">
      <img src={veedIcon} alt="VEED" className="w-7 h-7 rounded-md" />
      <span className="text-white/90 text-sm font-bold tracking-wide" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
        VEED
      </span>
    </div>
  );
}

function LovableLogo() {
  return (
    <div className="flex items-center gap-1.5">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="hsl(345 60% 50%)" />
      </svg>
      <span className="text-white/70 text-xs font-medium tracking-wide" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
        Lovable
      </span>
    </div>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "hsl(0 0% 5%)" }}>
      <header className="flex items-center justify-center gap-6 px-6 sm:px-10 py-4">
        <VeedLogo />
        <div className="w-px h-5 bg-white/[0.1]" />
        <LovableLogo />
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
