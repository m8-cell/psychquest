import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import creditsMusic from "@/assets/credits-music.wav";
import forest from "@/assets/scene-forest.jpg";
import lake from "@/assets/scene-lake.jpg";
import mountain from "@/assets/scene-mountain.jpg";
import cottage from "@/assets/scene-cottage.jpg";
import { type Answers } from "@/lib/assessment";
import { HomeButton } from "@/components/HomeButton";
import { KEYS, readJSON, writeJSON, getDurationMs, loadAssessment, clearProgress, type Participant } from "@/lib/storage";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/complete")({
  head: () => ({
    meta: [
      { title: "Journey's End — PsychQuest" },
      { name: "description", content: "Thank you for completing your reflection." },
    ],
  }),
  component: Complete,
});

const SCENES = [forest, lake, mountain];

function Complete() {
  const assessment = useMemo(() => loadAssessment(), []);
  const [answers, setAnswers] = useState<Answers>({});
  const [name, setName] = useState<string>("traveler");
  const [saved, setSaved] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const [creditsPhase, setCreditsPhase] = useState<"scrolling" | "empty" | "nudge" | "catWalking">("scrolling");

  const musicRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => { musicRef.current?.pause(); musicRef.current = null; };
  }, []);

  function startMusic() {
  if (musicRef.current) return;
  const audio = new Audio(creditsMusic);
  audio.volume = 0;
  audio.loop = true;
  audio.play().catch((e) => console.error("Credits music failed:", e));
  audio.onerror = () => console.error("Credits music load error:", audio.error?.code, creditsMusic);
  musicRef.current = audio;

    const TARGET_VOLUME = 0.4;
    let v = 0;
    const fade = setInterval(() => {
      v = Math.min(TARGET_VOLUME, v + 0.04);
      audio.volume = v;
      if (v >= TARGET_VOLUME) clearInterval(fade);
    }, 150);
  }

  useEffect(() => {
    const parsedAnswers = readJSON<Answers>(KEYS.answers, {});
    const parsedParticipant = readJSON<Participant>(KEYS.participant, {});
    const parsedFeedback = readJSON<Record<string, unknown>>(KEYS.feedback, {});
    setAnswers(parsedAnswers);
    if (parsedParticipant.fullName) setName(parsedParticipant.fullName.split(" ")[0]);

    const existingId = localStorage.getItem(KEYS.submittedId);
    if (existingId) {
      setSubmittedId(existingId);
      setSaved(true);
      if (Object.keys(parsedFeedback).length > 0) {
        supabase
          .from("submissions")
          .update({ feedback: parsedFeedback })
          .eq("id", existingId)
          .select()
          .then(({ error }) => {
            if (error) console.error("Feedback update failed:", error.message);
          });
      }
      return;
    }

    const id = crypto.randomUUID();
    const durationMs = getDurationMs();
    const record = {
      id,
      submittedAt: new Date().toISOString(),
      durationMs,
      durationReadable: durationMs != null ? formatDuration(durationMs) : null,
      participant: parsedParticipant,
      answers: parsedAnswers,
      feedback: parsedFeedback,
    };
    try {
      const archive = JSON.parse(localStorage.getItem(KEYS.archive) || "[]");
      archive.push(record);
      localStorage.setItem(KEYS.archive, JSON.stringify(archive));
      localStorage.setItem(KEYS.submittedId, id);
      setSubmittedId(id);
      setSaved(true);
    } catch {
      /* ignore */
    }
    supabase
      .from("submissions")
      .insert({
        id,
        submitted_at: record.submittedAt,
        duration_ms: durationMs,
        participant: parsedParticipant,
        answers: parsedAnswers,
        feedback: parsedFeedback,
      })
      .then(({ error }) => {
        if (error) console.error("Supabase submit failed:", error.message);
      });
  }, []);

  useEffect(() => {
    if (!ended) return;
    setCreditsPhase("scrolling");
   }, [ended]);

  function handleCreditsScrollEnd() {
    setCreditsPhase("empty");
    const t2 = setTimeout(() => setCreditsPhase("nudge"), 60000);
    return () => clearTimeout(t2);
  }

  const summary = useMemo(() => buildSummary(answers), [answers]);

  const lines = useMemo(() => {
    const out: { prompt: string; value: string }[] = [];
    for (const c of assessment.chapters) {
      for (const q of c.questions) {
        const raw = answers[q.id];
        if (raw === undefined) continue;
        let displayValue = String(raw);
        if (q.type === "likert") {
          const match = q.scale.find((s) => s.value === raw);
          if (match) displayValue = match.label;
        }
        out.push({ prompt: q.prompt, value: displayValue });
      }
    }
    return out;
  }, [answers, assessment]);

  const hasFeedback = !!readJSON<Record<string, unknown> | null>(KEYS.feedback, null);

  function finishAndClear() {
    clearProgress();
    window.location.href = "/";
  }

  if (ended) {
    return (
      <div className="crt min-h-screen relative overflow-hidden bg-[color:var(--irish)]">
        <HomeButton />
        <div className="absolute inset-0 overflow-hidden">
          <div className="credits-reel">
            {[forest, lake, mountain, cottage, forest, lake, mountain, cottage].map((src, i) => (
              <div key={i} className="credits-frame">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-[color:var(--irish)]/55" />
              </div>
            ))}
          </div>
        </div>

        <main className="relative z-10 max-w-xl mx-auto px-3 sm:px-4 py-8">
          <section className="relative h-[78vh] overflow-hidden border-[3px] border-[color:var(--mac)] bg-[color:var(--irish)]/40">
            {creditsPhase === "scrolling" && (
              <div className="credits-text" onAnimationEnd={handleCreditsScrollEnd}>
                <p className="font-pixel text-[14px] text-[color:var(--mac)] text-center mb-6">
                  ✦ YOUR REFLECTION ✦
                </p>
                <div className="px-4 mb-10 text-center">
                  <p className="text-[20px] text-white leading-[1.4]">{summary}</p>
                </div>

                <p className="font-pixel text-[12px] text-[color:var(--mac)] text-center mb-6">
                  ✦ YOUR ANSWERS ✦
                </p>
                {lines.map((l, i) => (
                  <div key={i} className="text-center mb-5 px-4">
                    <p className="font-pixel text-[9px] text-[color:var(--mac)]/90 mb-1">{l.prompt}</p>
                    <p className="text-[20px] text-white">{l.value}</p>
                  </div>
                ))}

                <div className="mt-10 mb-2 text-center">
                  <p className="font-pixel text-[14px] text-[color:var(--mac)] mb-4">✦ CREDITS ✦</p>
                  <p className="font-pixel text-[10px] text-white/90">A PSYCHQUEST JOURNEY</p>
                  <p className="text-[22px] text-white mt-2">Crafted by MY TWO BRAINS Cells with Pure Luck and Zero Planning</p>
                  <p className="font-pixel text-[10px] text-white/80 mt-6">WITH GRATITUDE TO</p>
                  <p className="text-[20px] text-white"> Nobody in particular. i did everythig and..... the AI that helped build this world</p>
                  <p className="font-pixel text-[10px] text-white/80 mt-6">AND, MOST OF ALL</p>
                  <p className="text-[20px] text-white">you, traveler — thank you for walking the path</p>
                  <p className="font-pixel text-[10px] text-white/60 mt-10">— fin —</p>
                </div>
              </div>
            )}

            {creditsPhase === "nudge" && (
              <div className="absolute inset-0 flex items-center justify-center px-4">
                <div className="dialogue-box max-w-md !p-5 text-center">
                  <p className="font-pixel text-[11px] text-[color:var(--fire)] mb-2">★ INNKEEPER</p>
                  <p className="text-[20px] text-[color:var(--irish)] leading-[1.4]">
                    Wow, you've got some free time, traveler? It's already ended — go on, leave whenever you like.
                  </p>
                </div>
              </div>
            )}

          
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="crt min-h-screen relative overflow-hidden bg-[color:var(--irish)]">
      <HomeButton />

      <div className="absolute inset-0 overflow-hidden">
        <div className="credits-reel">
          {[forest, lake, mountain, cottage, forest, lake, mountain, cottage].map((src, i) => (
            <div key={i} className="credits-frame">
              <img src={src} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-[color:var(--irish)]/55" />
            </div>
          ))}
        </div>
      </div>

      <main className="relative z-10 max-w-xl mx-auto px-3 sm:px-4 py-8 sm:py-10">
        <div className="text-center mb-5">
          <p className="font-pixel text-[11px] sm:text-[12px] text-[color:var(--mac)] drop-shadow-[2px_2px_0_#663025]">
            ✦ JOURNEY COMPLETE ✦
          </p>
          <h1 className="font-pixel text-white text-[18px] sm:text-[24px] drop-shadow-[3px_3px_0_#663025] mt-3 leading-snug">
            Welcome to the hearth, {name}.
          </h1>
        </div>

        <div className="dialogue-box !p-4 sm:!p-5">
          <p className="font-pixel text-[11px] text-[color:var(--fire)] mb-2">★ INNKEEPER</p>
          <p className="text-[20px] sm:text-[22px] leading-[1.4] text-[color:var(--irish)]">
            You've walked the whole path. Your reflections have been safely tucked
            into the innkeeper's journal.
          </p>

          <div className="mt-4 pixel-panel-sm !bg-[color:var(--mac)]/60 !p-3">
            <p className="font-pixel text-[10px] text-[color:var(--irish)] mb-2">YOUR REFLECTION</p>
            <p className="text-[18px] sm:text-[20px] text-[color:var(--irish)] leading-[1.4]">{summary}</p>
          </div>

          {saved && submittedId && (
            <p className="mt-3 font-pixel text-[9px] text-[color:var(--irish)]/70">
              ✓ Submitted · #{submittedId.slice(0, 8)}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            {!hasFeedback && (
              <Link to="/feedback" className="pixel-btn">✎ Give Feedback</Link>
            )}
            <button
              onClick={() => { clearProgress(); setEnded(true); startMusic(); }}
              className="pixel-btn pixel-btn-ghost"
            >
              End ✓
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function buildSummary(a: Answers): string {
  if (!Object.keys(a).length) return "No responses recorded yet. Return to the path whenever you're ready.";
  const nums = Object.values(a).filter((v) => typeof v === "number") as number[];
  const avg = nums.length ? nums.reduce((s, n) => s + n, 0) / nums.length : 3;
  const tone = avg >= 4 ? "steady and bright" : avg >= 3 ? "balanced and thoughtful" : "tender and searching";
  const value = a["m2"] ? ` Today, ${String(a["m2"]).toLowerCase()} seems alive in you.` : "";
  return `Across the woods, the lake, and the ridge, your answers felt ${tone}.${value} Whatever the next season holds, may it find you well.`;
}

function formatDuration(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s`;
}
