import { useState, useEffect} from "react";

export default function ProfilePage() {
  const [isFollowing, setIsFollowing] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    document.body.classList.add("auth-page");
    return () => {
      document.body.classList.remove("auth-page");
    };
  }, []);
  const handleCopy = () => {
    navigator.clipboard.writeText("aryan.kulkarni@example.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="min-h-screen bg-[#080c14] text-white flex items-center justify-center px-4 py-16"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Ambient glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-160px] left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full bg-sky-500/[0.06] blur-[100px]" />
        <div className="absolute bottom-[-100px] left-1/4 w-[400px] h-[300px] rounded-full bg-indigo-600/[0.05] blur-[80px]" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm overflow-hidden">

          {/* Top banner */}
          <div className="flex items-center gap-4 py-10">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 30% 50%, rgba(56,189,248,0.12) 0%, transparent 60%), radial-gradient(circle at 80% 30%, rgba(99,102,241,0.10) 0%, transparent 55%)",
              }}
            />
            {/* Subtle grid */}
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />
          </div>

          {/* Body */}
          <div className="px-8 pb-8">
            {/* Avatar row */}
            <div className="flex items-end justify-between -mt-12 mb-6">
              <div className="relative">
                <div
                  className="w-20 h-20 rounded-2xl border-2 border-[#080c14] bg-gradient-to-br from-sky-400/25 to-indigo-500/25 flex items-center justify-center text-xl font-medium text-sky-300 tracking-wider select-none"
                  style={{
                    boxShadow:
                      "0 0 0 1px rgba(56,189,248,0.15), inset 0 1px 0 rgba(255,255,255,0.08)",
                  }}
                >
                  AK
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#080c14]" />
              </div>

              {/* Actions */}
              <div className="flex gap-2 mb-2 py-4">
                <button
                  onClick={handleCopy}
                  className="h-9 px-3 rounded-xl border border-white/10 bg-white/5 text-xs text-slate-400 hover:text-white hover:bg-white/10 transition-all duration-200"
                >
                  {copied ? "Copied!" : "Copy email"}
                </button>
                <button
                  onClick={() => setIsFollowing((p) => !p)}
                  className={`h-9 px-4 rounded-xl text-xs font-medium transition-all duration-200 ${
                    isFollowing
                      ? "bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10"
                      : "bg-sky-500/15 text-sky-300 border border-sky-400/25 hover:bg-sky-500/25"
                  }`}
                >
                  {isFollowing ? "Following ✓" : "Follow"}
                </button>
              </div>
            </div>

            {/* Name */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-lg font-semibold text-white tracking-tight">
                  Aryan Kulkarni
                </h1>
                <span className="w-4 h-4 rounded-full bg-sky-400/20 border border-sky-400/40 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                </span>
              </div>
              <p className="text-sm text-slate-500">@aryan.kulkarni · Pune, India</p>
            </div>

            {/* Bio */}
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              Product designer &amp; frontend engineer. I build things at the intersection of craft
              and code — clean interfaces, thoughtful systems, zero compromise on detail.
            </p>

            <div className="border-t border-white/[0.06] mb-5" />

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-6">
              {["Design Systems", "React", "Figma", "TypeScript", "Open Source"].map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] text-slate-400"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Links */}
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <a
                href="#"
                className="hover:text-sky-400 transition-colors duration-150 flex items-center gap-1.5"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                aryankulkarni.dev
              </a>
              <a
                href="#"
                className="hover:text-sky-400 transition-colors duration-150 flex items-center gap-1.5"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                </svg>
                github/aryan-k
              </a>
              <span className="ml-auto text-slate-600 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Online
              </span>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-4">Member since January 2024</p>
      </div>
    </div>
  );
}
