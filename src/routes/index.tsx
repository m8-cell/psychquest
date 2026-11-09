import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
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

type Modal = null | "about" | "learn";

function Landing() {
  const [modal, setModal] = useState<Modal>(null);

  return (
    <div className="crt min-h-screen relative overflow-hidden">
      <img
        src={landing}
        alt="Pixel-art valley at sunset with a winding path to a village"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-[color:var(--irish)]/30" />

      {/* Header bar */}
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 shrink-0 bg-[color:var(--mac)] border-[3px] border-[color:var(--irish)] grid place-items-center text-[color:var(--irish)] font-pixel text-[10px] shadow-[3px_3px_0_var(--irish)]">
            PQ
          </div>
          <span className="font-pixel text-white text-[10px] sm:text-[12px] drop-shadow-[2px_2px_0_#663025] truncate">
            PSYCHQUEST
          </span>
        </div>
        <nav className="flex gap-2">
          <button onClick={() => setModal("about")} className="pixel-btn pixel-btn-ghost !text-[10px] !py-2 !px-3">
            About
          </button>
          <Link to="/admin" className="pixel-btn pixel-btn-ghost !text-[10px] !py-2 !px-3" title="Admin">
            ⚿
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <main className="relative z-10 max-w-3xl mx-auto px-4 pt-4 sm:pt-6 pb-24">
        <div className="text-center mb-6">
          <p className="font-pixel text-[color:var(--mac)] text-[10px] sm:text-[12px] drop-shadow-[2px_2px_0_#663025] mb-3">
            ✦ A QUIET ADVENTURE AWAITS ✦
          </p>
          <h1 className="font-pixel text-white text-[20px] sm:text-[32px] leading-[1.4] drop-shadow-[3px_3px_0_#663025]">
            Begin your journey of reflection.
          </h1>
        </div>

        <div className="dialogue-box max-w-2xl mx-auto !p-4 sm:!p-5">
          <p className="font-pixel text-[11px] text-[color:var(--fire)] mb-3">★ INNKEEPER</p>
          <p className="text-[20px] sm:text-[22px] leading-[1.5] text-[color:var(--irish)]">
            Welcome, traveler. Beyond these hills lies a wandering path — quiet woods,
            still lakes, starlit ridges. Each place will ask you a small question.
          </p>
          <p className="text-[20px] sm:text-[22px] leading-[1.5] text-[color:var(--irish)] mt-3">
            There are no right answers here. No scores, no levels. Only your honest
            reflection.<span className="anim-blink">▌</span>
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/intake" className="pixel-btn">▶ Start Assessment</Link>
            <button onClick={() => setModal("learn")} className="pixel-btn pixel-btn-ghost" type="button">
              Learn More
            </button>
          </div>
        </div>

        {/* Three feature panels */}
        <div className="grid sm:grid-cols-3 gap-4 sm:gap-5 mt-8 sm:mt-10">
          {[
            { icon: "✿", title: "Gentle Pace", body: "There's no time limit." },
            { icon: "♡", title: "No Scoring", body: "No right or wrong, no leaderboards." },
            { icon: "✦", title: "Private", body: "Your answers stay with you and with us." },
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

      {modal && <InfoModal kind={modal} onClose={() => setModal(null)} />}
    </div>
  );
}

function InfoModal({ kind, onClose }: { kind: "about" | "learn"; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[100] bg-black/70 grid place-items-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="pixel-panel max-w-2xl w-full max-h-[90vh] overflow-y-auto !p-5 sm:!p-6 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <p className="font-pixel text-[12px] sm:text-[13px] text-[color:var(--fire)]">
            {kind === "about" ? "✎ ABOUT THIS ASSESSMENT" : "✦ LEARN MORE"}
          </p>
          <button onClick={onClose} className="pixel-btn pixel-btn-ghost !text-[10px] !py-1 !px-2">✕</button>
        </div>

        {kind === "about" ? <AboutBody /> : <LearnBody />}

        <div className="mt-5 text-right">
          <button onClick={onClose} className="pixel-btn">Got it ▶</button>
        </div>
      </div>
    </div>
  );
}

function AboutBody() {
  return (
    <div className="space-y-3 text-[18px] sm:text-[19px] text-[color:var(--irish)] leading-[1.55]">
      <p>Welcome and thank you for participating in this assessment.</p>
      <p>
         This study is being conducted by <strong>KHUSHMAN MINJ</strong>, a Master of Arts (M.A.) Applied Psychology student in AMITY UNIVERSITY RAIPUR Chhattisgarh (batch 2025-27), as part of an academic research project. The purpose of this research is to examine the relationship between user engagement, interest, enjoyment, motivation, and overall experience while completing a psychological assessment presented
        in a gamified format.
      </p>
      <p>
        Traditional psychological assessments are often presented in a standard questionnaire format. This research aims to explore whether incorporating game-like elements into an assessment can influence participants' interest, engagement, attention, motivation, and overall assessment experience.
      </p>
      <p>
        Your participation will contribute to a better understanding of how gamification can be
        used in psychological assessment settings and may help improve future assessment methods.
      </p>
      <p className="font-pixel text-[11px] text-[color:var(--fire)] mt-4">CONFIDENTIALITY & DATA PROTECTION</p>
      <p>
        All information collected during this study will be treated with strict confidentiality.
        Individual responses will not be disclosed to unauthorized persons. Data will be analyzed
        in aggregate form for research purposes, and personal information will be protected in
        accordance with ethical research guidelines.
      </p>
      <p className="font-pixel text-[11px] text-[color:var(--fire)] mt-4">ABOUT THE STUDENT</p>
      <p>
        <strong>KHUSHMAN MINJ</strong>
        <br />Master of Arts (M.A.) in Applied Psychology batch 2025-27
        <br />Academic Research Study on Gamified Psychological Assessment and User Engagement
      </p>
      <p className="italic">Thank you for your valuable participation and contribution to psychological research.</p>
    </div>
  );
}

function LearnBody() {
  return (
    <div className="space-y-3 text-[18px] sm:text-[19px] text-[color:var(--irish)] leading-[1.55]">
      <p className="font-pixel text-[11px] text-[color:var(--fire)]">WHAT IS A GAMIFIED ASSESSMENT?</p>
      <p>
        A gamified assessment is an assessment that incorporates game-inspired elements into the
        assessment experience. Instead of presenting questions in a traditional survey format,
        gamified assessments use interactive design features to make the experience more engaging
        and enjoyable for participants.
      </p>
      <p>
        Gamification does not change the meaning of the questions or the psychological concepts
        being measured. Its purpose is to improve user engagement, maintain attention, and create
        a more positive assessment experience.
      </p>

      <p className="font-pixel text-[11px] text-[color:var(--fire)] mt-3">WHY THIS RESEARCH?</p>
      <p>This study explores how participants experience a psychological assessment when presented in a gamified format, focusing on:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Interest</li>
        <li>Engagement</li>
        <li>Attention</li>
        <li>Motivation</li>
        <li>User Experience</li>
        <li>Satisfaction with the Assessment Process</li>
      </ul>
      <p>
        The findings may contribute to future developments in psychological assessment, educational
        technology, and digital mental health tools.
      </p>

      <p className="font-pixel text-[11px] text-[color:var(--fire)] mt-3">HOW WILL MY RESPONSES BE USED?</p>
      <p>
        The information collected through this assessment will be used solely for academic and
        research purposes. Responses will be analyzed collectively, and individual participants
        will not be identified in any published results.
      </p>

      <p className="font-pixel text-[11px] text-[color:var(--fire)] mt-3">IS PARTICIPATION VOLUNTARY?</p>
      <p>Yes. Participation is completely voluntary. You may choose not to participate or discontinue participation before submitting your responses.</p>

      <p className="font-pixel text-[11px] text-[color:var(--fire)] mt-3">ARE THERE RIGHT OR WRONG ANSWERS?</p>
      <p>No. This is a psychological assessment, not a test of knowledge or ability. There are no correct or incorrect responses. The most valuable response is your honest opinion and personal experience.</p>

      <p className="font-pixel text-[11px] text-[color:var(--fire)] mt-3">CONFIDENTIALITY</p>
      <p>All personal information and assessment responses will be treated confidentially. Data will be stored securely and used only for research and educational purposes.</p>

      <p className="font-pixel text-[11px] text-[color:var(--fire)] mt-3">ABOUT THE STUDENT</p>
      <p><strong>Khushman minj</strong> — MA Applied Psychology</p>
      <p className="italic">Thank you for contributing to this research.</p>
    </div>
  );
}