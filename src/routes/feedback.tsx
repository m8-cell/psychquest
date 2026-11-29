import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { HomeButton } from "@/components/HomeButton";
import cottage from "@/assets/scene-cottage.jpg";
import catMeme from "@/assets/cat.gif";
import laughSound from "@/assets/cat-laugh-meme-1.mp3";
import { KEYS, writeJSON } from "@/lib/storage";

export const Route = createFileRoute("/feedback")({
  head: () => ({
    meta: [
      { title: "A Quick Chat — PsychQuest" },
      { name: "description", content: "An optional, lighthearted feedback round before you finish." },
    ],
  }),
  component: Feedback,
});

type Step = "single" | "single_quip" | "single_yes" | "fun" | "fun_quip" | "open";

const SHOW_FUN_QUESTIONS = false; // Set to true to show the fun questions, false to skip them;
function Feedback() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(SHOW_FUN_QUESTIONS ?"single" : "open");
  const [data, setData] = useState<Record<string, string>>({});
  const [openText, setOpenText] = useState("");

  useEffect(() => {
    if (step !== "single_yes") return;
    const audio = new Audio(laughSound);
    audio.volume = 0.7;
    audio.play().catch(() => {});
    return () => { audio.pause(); audio.currentTime = 0; };
  }, [step]);

  function save(k: string, v: string) {
    setData((d) => ({ ...d, [k]: v }));
  }

  function finish() {
    const payload = { ...data, openFeedback: openText.trim() };
    writeJSON(KEYS.feedback, payload);
    navigate({ to: "/journey" });
  }
  
  function skipOpen() {
    const payload = { ...data, openFeedback: "" };
    writeJSON(KEYS.feedback, payload);
    navigate({ to: "/journey" });
  }

  return (
    <div className="crt min-h-screen relative overflow-hidden">
      <img src={cottage} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-[color:var(--irish)]/40" />
      <HomeButton />

      <main className="relative z-10 max-w-xl mx-auto px-3 sm:px-4 py-8 sm:py-10">
        <div className="text-center mb-5">
          <p className="font-pixel text-[11px] sm:text-[12px] text-[color:var(--mac)] drop-shadow-[2px_2px_0_#663025]">
            ✦ ONE MORE STOP ✦
          </p>
        </div>

        <div className="dialogue-box !p-4 sm:!p-5">
          <p className="font-pixel text-[11px] text-[color:var(--fire)] mb-3">★ INNKEEPER</p>

          {step === "single" && (
            <>
              <p className="text-[20px] sm:text-[22px] leading-[1.4] text-[color:var(--irish)]">
                Brave question first… are you <em>single</em>?
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  className="pixel-btn"
                  onClick={() => { save("single", "yes"); setStep("single_yes"); }}
                >
                  Yes ▶
                </button>
                <button
                  className="pixel-btn pixel-btn-ghost"
                  onClick={() => { save("single", "no"); setStep("single_quip"); }}
                >
                  Nope
                </button>
              </div>
            </>
          )}

          {step === "single_yes" && (
            <>
              <p className="text-[20px] sm:text-[22px] leading-[1.4] text-[color:var(--irish)]">
                The cat in the room heard you. The cat has thoughts.
              </p>
              <div className="mt-4 flex justify-center">
                <img
                  src={catMeme}
                  alt="A cat laughing and pointing"
                  className="max-w-[260px] w-full border-[4px] border-[color:var(--irish)] shadow-[4px_4px_0_var(--irish)]"
                />
              </div>
              <p className="mt-3 text-[18px] text-[color:var(--irish)]/80 text-center italic">
                "HAHAHAHA" — the cat
              </p>
              <div className="mt-5 text-center">
                <button className="pixel-btn" onClick={() => setStep("fun")}>Okay, next ▶</button>
              </div>
            </>
          )}

          {step === "single_quip" && (
            <>
              <p className="text-[20px] sm:text-[22px] leading-[1.4] text-[color:var(--irish)]">
                Already taken!!!!!!. Anyway — moving on
                before this gets awkward…
              </p>
              <div className="mt-5">
                <button className="pixel-btn" onClick={() => setStep("fun")}>Hahaha ▶</button>
              </div>
            </>
          )}

          {step === "fun" && (
            <>
              <p className="text-[20px] sm:text-[22px] leading-[1.4] text-[color:var(--irish)]">
                Tougher one now: would you fight 100 duck-sized horses,
                or 1 horse-sized duck?
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  className="pixel-btn"
                  onClick={() => { save("fight", "100 duck-horses"); setStep("fun_quip"); }}
                >
                  100 tiny horses
                </button>
                <button
                  className="pixel-btn pixel-btn-ghost"
                  onClick={() => { save("fight", "1 horse-duck"); setStep("fun_quip"); }}
                >
                  1 giant duck
                </button>
              </div>
            </>
          )}

          {step === "fun_quip" && (
            <>
              <p className="text-[20px] sm:text-[22px] leading-[1.4] text-[color:var(--irish)]">
                Bold choice. The innkeeper writes it down very seriously
                in a very serious book. 📓✍️
              </p>
              <div className="mt-5">
                <button className="pixel-btn" onClick={() => setStep("open")}>Last bit ▶</button>
              </div>
            </>
          )}

          {step === "open" && (
            <>
              <p className="text-[20px] sm:text-[22px] leading-[1.4] text-[color:var(--irish)]">
                Final stop. Anything at all you'd like to tell us — kind, harsh,
                weird, profound? The page is yours.
              </p>
              <textarea
                className="pixel-input mt-4 min-h-[120px] resize-none"
                placeholder="Write whatever you want…"
                value={openText}
                onChange={(e) => setOpenText(e.target.value)}
              />
              <div className="mt-4 flex flex-wrap gap-3">
                <button className="pixel-btn pixel-btn-ghost" onClick={skipOpen}>Skip</button>
                <button className="pixel-btn" onClick={finish}>Submit ▶</button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}