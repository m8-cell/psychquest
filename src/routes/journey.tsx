import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ASSESSMENT, type Answers } from "@/lib/assessment";

export const Route = createFileRoute("/journey")({
  head: () => ({
    meta: [
      { title: "The Wandering Path — PsychQuest" },
      { name: "description", content: "Walk through the assessment one quiet step at a time." },
    ],
  }),
  component: Journey,
});

type Flat = { chapterIdx: number; qIdx: number };

function Journey() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Answers>({});
  const [pos, setPos] = useState<Flat>({ chapterIdx: 0, qIdx: 0 });
  const [fade, setFade] = useState(false);
  const [showChapterIntro, setShowChapterIntro] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem("pq_answers");
    if (stored) setAnswers(JSON.parse(stored));
    if (!sessionStorage.getItem("pq_participant")) navigate({ to: "/intake" });
  }, [navigate]);

  const total = useMemo(
    () => ASSESSMENT.chapters.reduce((s, c) => s + c.questions.length, 0),
    [],
  );
  const completed = useMemo(() => {
    let n = 0;
    for (let i = 0; i < pos.chapterIdx; i++) n += ASSESSMENT.chapters[i].questions.length;
    n += pos.qIdx;
    return n;
  }, [pos]);
  const percent = Math.round((completed / total) * 100);

  const chapter = ASSESSMENT.chapters[pos.chapterIdx];
  const question = chapter.questions[pos.qIdx];

  function persist(next: Answers) {
    setAnswers(next);
    sessionStorage.setItem("pq_answers", JSON.stringify(next));
  }

  function answer(value: string | number) {
    const next = { ...answers, [question.id]: value };
    persist(next);
    advance();
  }

  function advance() {
    setFade(true);
    setTimeout(() => {
      if (pos.qIdx + 1 < chapter.questions.length) {
        setPos({ chapterIdx: pos.chapterIdx, qIdx: pos.qIdx + 1 });
        setFade(false);
      } else if (pos.chapterIdx + 1 < ASSESSMENT.chapters.length) {
        setPos({ chapterIdx: pos.chapterIdx + 1, qIdx: 0 });
        setShowChapterIntro(true);
        setFade(false);
      } else {
        navigate({ to: "/complete" });
      }
    }, 280);
  }

  function back() {
    if (pos.qIdx > 0) setPos({ chapterIdx: pos.chapterIdx, qIdx: pos.qIdx - 1 });
    else if (pos.chapterIdx > 0) {
      const prev = ASSESSMENT.chapters[pos.chapterIdx - 1];
      setPos({ chapterIdx: pos.chapterIdx - 1, qIdx: prev.questions.length - 1 });
    }
  }

  if (showChapterIntro) {
    return (
      <ChapterIntro
        chapter={chapter}
        index={pos.chapterIdx}
        total={ASSESSMENT.chapters.length}
        onContinue={() => setShowChapterIntro(false)}
      />
    );
  }

  return (
    <div className="crt min-h-screen relative overflow-hidden">
      <img src={chapter.scene} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-[color:var(--irish)]/40" />

      {/* Top bar: journey map */}
      <div className="relative z-10 px-4 sm:px-8 pt-5">
        <JourneyMap currentChapter={pos.chapterIdx} percent={percent} />
      </div>

      {/* Question dialogue */}
      <main className="relative z-10 max-w-2xl mx-auto px-4 pt-10 pb-16">
        <div className={`transition-opacity duration-200 ${fade ? "opacity-0" : "opacity-100"}`}>
          <div className="dialogue-box">
            <div className="flex items-center justify-between mb-3">
              <p className="font-pixel text-[10px] text-[color:var(--fire)]">★ {chapter.title.split("—")[0].trim()}</p>
              <p className="font-pixel text-[10px] text-[color:var(--irish)]/70">
                Q {pos.qIdx + 1}/{chapter.questions.length}
              </p>
            </div>
            <p className="text-[24px] leading-[1.4] text-[color:var(--irish)]">{question.prompt}</p>

            <div className="mt-6">
              {question.type === "likert" && (
                <div className="space-y-2">
                  {question.scale.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => answer(s.value)}
                      data-selected={answers[question.id] === s.value}
                      className="pixel-choice"
                    >
                      <span className="pixel-bullet" />
                      <span className="font-pixel text-[10px] mr-2">{s.value}</span>
                      <span>{s.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {question.type === "choice" && (
                <div className="space-y-2">
                  {question.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => answer(opt)}
                      data-selected={answers[question.id] === opt}
                      className="pixel-choice"
                    >
                      <span className="pixel-bullet" />
                      <span>{opt}</span>
                    </button>
                  ))}
                </div>
              )}

              {question.type === "text" && <TextInput question={question} onSubmit={answer} initial={answers[question.id] as string | undefined} />}
            </div>

            <div className="mt-6 flex justify-between">
              <button onClick={back} className="pixel-btn pixel-btn-ghost !text-[10px]" disabled={completed === 0}>
                ← Back
              </button>
              <p className="font-pixel text-[8px] text-[color:var(--irish)]/60 self-center">
                {percent}% along the path
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function TextInput({ question, onSubmit, initial }: { question: { placeholder?: string }; onSubmit: (v: string) => void; initial?: string }) {
  const [v, setV] = useState(initial ?? "");
  return (
    <div className="space-y-3">
      <textarea
        className="pixel-input min-h-[120px] resize-none"
        placeholder={question.placeholder}
        value={v}
        onChange={(e) => setV(e.target.value)}
      />
      <button className="pixel-btn" onClick={() => onSubmit(v.trim() || "—")} disabled={!v.trim()}>
        Continue ▶
      </button>
    </div>
  );
}

function ChapterIntro({
  chapter,
  index,
  total,
  onContinue,
}: {
  chapter: (typeof ASSESSMENT.chapters)[number];
  index: number;
  total: number;
  onContinue: () => void;
}) {
  return (
    <div className="crt min-h-screen relative overflow-hidden">
      <img src={chapter.scene} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-[color:var(--irish)]/55" />
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="pixel-panel max-w-xl text-center">
          <p className="font-pixel text-[10px] text-[color:var(--fire)] mb-2">
            CHAPTER {index + 1} OF {total}
          </p>
          <h2 className="font-pixel text-[16px] sm:text-[20px] text-[color:var(--irish)] leading-relaxed">
            {chapter.title}
          </h2>
          <p className="mt-4 text-[22px] text-[color:var(--irish)]/80">{chapter.subtitle}</p>
          <div className="mt-6">
            <button onClick={onContinue} className="pixel-btn">Walk forward ▶</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function JourneyMap({ currentChapter, percent }: { currentChapter: number; percent: number }) {
  return (
    <div className="pixel-panel-sm !p-3 max-w-3xl mx-auto bg-[color:var(--parchment)]/95">
      <div className="flex items-center justify-between mb-2">
        <p className="font-pixel text-[10px] text-[color:var(--irish)]">⌖ JOURNEY MAP</p>
        <p className="font-pixel text-[10px] text-[color:var(--irish)]/70">{percent}%</p>
      </div>
      <div className="flex items-center gap-2">
        {ASSESSMENT.chapters.map((c, i) => (
          <div key={c.id} className="flex items-center flex-1 last:flex-none">
            <div
              className={`w-6 h-6 border-[3px] border-[color:var(--irish)] grid place-items-center ${
                i < currentChapter ? "bg-[color:var(--fire)]" : i === currentChapter ? "bg-[color:var(--christine)] anim-float" : "bg-[#fff8e6]"
              }`}
              title={c.title}
            >
              <span className="font-pixel text-[8px] text-white">{i < currentChapter ? "✓" : i + 1}</span>
            </div>
            {i < ASSESSMENT.chapters.length - 1 && (
              <div className="flex-1 h-[6px] mx-1 bg-[#fff8e6] border-2 border-[color:var(--irish)] relative overflow-hidden">
                <div
                  className="h-full bg-[color:var(--christine)]"
                  style={{ width: i < currentChapter ? "100%" : i === currentChapter ? `${Math.min(100, percent * ASSESSMENT.chapters.length - i * 100)}%` : "0%" }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="progress-track mt-3">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
