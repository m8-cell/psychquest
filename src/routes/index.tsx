import { createFileRoute, Link } from "@tanstack/react-router";
import landing from "@/assets/landing-pixel.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PsychQuest — A Gentle Journey of Reflection" },
      {
        name: "description",
        content:
          "PsychQuest turns psychological assessments into a calm pixel-art journey. No scores, no rankings — just thoughtful reflection.",
      },
      { property: "og:title", content: "PsychQuest — A Gentle Journey of Reflection" },
      {
        property: "og:description",
        content:
          "A retro pixel-art assessment experience. Walk a quiet path, answer at your own pace.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="crt min-h-screen relative overflow-hidden">
      <img
        src={landing}
        alt="Pixel-art valley at sunset with a winding path to a village"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-[color:var(--irish)]/30" />

      {/* Header bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[color:var(--mac)] border-[3px] border-[color:var(--irish)] grid place-items-center text-[color:var(--irish)] font-pixel text-[10px] shadow-[3px_3px_0_var(--irish)]">
            PQ
          </div>
          <span className="font-pixel text-white text-[10px] sm:text-[12px] drop-shadow-[2px_2px_0_#663025]">
            PSYCHQUEST
          </span>
        </div>
        <nav className="flex gap-2">
          <Link to="/" className="pixel-btn pixel-btn-ghost !text-[10px] !py-2 !px-3 hidden sm:inline-block">
            About
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <main className="relative z-10 max-w-3xl mx-auto px-4 pt-6 pb-24">
        <div className="text-center mb-6">
          <p className="font-pixel text-[color:var(--mac)] text-[10px] sm:text-[12px] drop-shadow-[2px_2px_0_#663025] mb-3">
            ✦ A QUIET ADVENTURE AWAITS ✦
          </p>
          <h1 className="font-pixel text-white text-[20px] sm:text-[32px] leading-[1.4] drop-shadow-[3px_3px_0_#663025]">
            Begin your journey of reflection.
          </h1>
        </div>

        <div className="dialogue-box max-w-2xl mx-auto">
          <p className="font-pixel text-[10px] text-[color:var(--fire)] mb-3">★ INNKEEPER</p>
          <p className="text-[22px] leading-[1.5] text-[color:var(--irish)]">
            Welcome, traveler. Beyond these hills lies a wandering path — quiet woods,
            still lakes, starlit ridges. Each place will ask you a small question.
          </p>
          <p className="text-[22px] leading-[1.5] text-[color:var(--irish)] mt-3">
            There are no right answers here. No scores, no levels. Only your honest
            reflection.<span className="anim-blink">▌</span>
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/intake" className="pixel-btn">▶ Start Assessment</Link>
            <button className="pixel-btn pixel-btn-ghost" type="button">Learn More</button>
          </div>
        </div>

        {/* Three feature panels */}
        <div className="grid sm:grid-cols-3 gap-5 mt-10">
          {[
            { icon: "✿", title: "Gentle Pace", body: "One question at a time, no timer." },
            { icon: "♡", title: "No Scoring", body: "No right or wrong, no leaderboards." },
            { icon: "✦", title: "Private", body: "Your answers stay with you." },
          ].map((f) => (
            <div key={f.title} className="pixel-panel-sm text-center">
              <div className="font-pixel text-[18px] text-[color:var(--fire)] anim-float">{f.icon}</div>
              <h3 className="font-pixel text-[11px] text-[color:var(--irish)] mt-2 mb-1">{f.title}</h3>
              <p className="text-[18px] leading-tight text-[color:var(--irish)]/80">{f.body}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="relative z-10 text-center pb-4">
        <p className="font-pixel text-[8px] text-white/90 drop-shadow-[2px_2px_0_#663025]">
          © PSYCHQUEST · BUILT WITH CARE
        </p>
      </footer>
    </div>
  );
}
