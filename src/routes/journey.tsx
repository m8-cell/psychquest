import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { type Answers } from "@/lib/assessment";
import { HomeButton } from "@/components/HomeButton";
import { KEYS, readJSON, writeJSON, startTimerIfNeeded, loadAssessment,fetchAssessment } from "@/lib/storage";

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
  const [assessment , setAssessment] = useState(() => loadAssessment());
  useEffect (() => {
    fetchAssessment(). then (setAssessment);
  } , []);
  const [answers, setAnswers] = useState<Answers>({});
  const [pos, setPos] = useState<Flat>({ chapterIdx: 0, qIdx: 0 });
  const [fade, setFade] = useState(false);
  const [showChapterIntro, setShowChapterIntro] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [showRestStop, setShowRestStop] = useState(false);
  const [showMediaNote, setShowMediaNote] = useState(false);

  useEffect(() => {
    if (!readJSON(KEYS.participant, null)) {
      navigate({ to: "/intake" });
      return;
    }
    setAnswers(readJSON<Answers>(KEYS.answers, {}));
    const savedPos = readJSON<Flat | null>(KEYS.position, null);
    if (savedPos) {
      setPos(savedPos);
      setShowChapterIntro(savedPos.qIdx === 0);
    } else {
      setShowMediaNote(true);
    }
    startTimerIfNeeded();
    setHydrated(true);
  }, [navigate]);

  const total = useMemo(
    () => assessment.chapters.reduce((s, c) => s + c.questions.length, 0),
    [assessment],
  );
  const completed = useMemo(() => {
    let n = 0;
    for (let i = 0; i < pos.chapterIdx; i++) n += assessment.chapters[i].questions.length;
    n += pos.qIdx;
    return n;
  }, [pos, assessment]);
  const percent = total ? Math.round((completed / total) * 100) : 0;

  const chapter = assessment.chapters[pos.chapterIdx];
  const question = chapter?.questions[pos.qIdx];
  const isRevisiting = question ? answers[question.id] !== undefined : false;

  function persistPos(next: Flat) {
    setPos(next);
    writeJSON(KEYS.position, next);
  }

  function persistAnswers(next: Answers) {
    setAnswers(next);
    writeJSON(KEYS.answers, next);
  }

  function selectAnswer(value: string | number) {
    if (!question) return;
    const alreadyAnswered = answers[question.id] !== undefined;
    persistAnswers({ ...answers, [question.id]: value });
    if (!alreadyAnswered) advance();
  }

  function advance() {
    setFade(true);
    setTimeout(() => {
      if (pos.qIdx + 1 < chapter.questions.length) {
        persistPos({ chapterIdx: pos.chapterIdx, qIdx: pos.qIdx + 1 });
        setFade(false);
      } else if (pos.chapterIdx + 1 < assessment.chapters.length) {
        persistPos({ chapterIdx: pos.chapterIdx + 1, qIdx: 0 });
        setShowChapterIntro(true);
        if (pos.chapterIdx === 1) setShowRestStop(true);
        setFade(false);
      } else {
        navigate({ to: "/complete"}); // this shows the feedback popup
      }
    }, 280);
  }

  function back() {
    if (pos.qIdx > 0) persistPos({ chapterIdx: pos.chapterIdx, qIdx: pos.qIdx - 1 });
    else if (pos.chapterIdx > 0) {
      const prev = assessment.chapters[pos.chapterIdx - 1];
      persistPos({ chapterIdx: pos.chapterIdx - 1, qIdx: prev.questions.length - 1 });
    }
  }

  function continueForward() {
    if (!question) return;
  // If question hasn't been answered, mark it as SKIPPED
  if (answers[question.id] === undefined) {
    persistAnswers({ ...answers, [question.id]: "SKIPPED" });
  }
    advance();
  }

  if (!hydrated || !chapter) return null;

  if (showMediaNote) {
    return <MediaNote scene={chapter.scene} onContinue={() => setShowMediaNote(false)} />;
  }

  if (showRestStop) {
    return (
      <RestStop
        scene={chapter.scene}
        onYes={() => navigate({ to: "/feedback" })}
        onLater={() => setShowRestStop(false)}
      />
    );
  }
  if (showChapterIntro) {
    return (
      <ChapterIntro
        chapter={chapter}
        index={pos.chapterIdx}
        total={assessment.chapters.length}
        onContinue={() => setShowChapterIntro(false)}
      />
    );
  }

  return (
    <div className="crt min-h-screen relative overflow-hidden">
      <img src={chapter.scene} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-[color:var(--irish)]/30" />
      <HomeButton />

      <div className="relative z-10 px-3 sm:px-8 pt-4">
        <JourneyMap chapters={assessment.chapters} currentChapter={pos.chapterIdx} percent={percent} />
      </div>

      <main className="relative z-10 max-w-xl mx-auto px-3 sm:px-4 pt-6 pb-10">
        <div className={`transition-opacity duration-200 ${fade ? "opacity-0" : "opacity-100"}`}>
          <div className="dialogue-box !p-4 sm:!p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="font-pixel text-[11px] text-[color:var(--fire)]">★ {chapter.title.split("—")[0].trim()}</p>
              <p className="font-pixel text-[10px] text-[color:var(--irish)]/70">
                Q {pos.qIdx + 1}/{chapter.questions.length}
              </p>
            </div>
            <p className="text-[20px] sm:text-[22px] leading-[1.35] text-[color:var(--irish)]">{question!.prompt}</p>

            <div className="mt-4">
              {question!.type === "likert" && (
                <div className="space-y-1.5">
                  {question!.scale.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => selectAnswer(s.value)}
                      data-selected={answers[question!.id] === s.value}
                      className="pixel-choice !py-2 !text-[18px]"
                    >
                      <span className="pixel-bullet" />
                      <span className="font-pixel text-[10px] mr-2">{s.value}</span>
                      <span>{s.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {question!.type === "choice" && (
                <div className="space-y-1.5">
                  {question!.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => selectAnswer(opt)}
                      data-selected={answers[question!.id] === opt}
                      className="pixel-choice !py-2 !text-[18px]"
                    >
                      <span className="pixel-bullet" />
                      <span>{opt}</span>
                    </button>
                  ))}
                </div>
              )}

              {question!.type === "text" && <TextInput question={question!} onSubmit={(v) => { selectAnswer(v); advance(); }} initial={answers[question!.id] as string | undefined} />}
            </div>

            <div className="mt-4 flex justify-between items-center">
              <button onClick={back} className="pixel-btn pixel-btn-ghost !text-[10px] !py-2 !px-3" disabled={completed === 0}>
                ← Back
              </button>
              <p className="font-pixel text-[9px] text-[color:var(--irish)]/60">
                {percent}% along the path
              </p>
              {isRevisiting && (question!.type === "likert" || question!.type === "choice") && (
                <button
                  className="pixel-btn !text-[10px] !py-2 !px-3"
                  onClick={continueForward}
                  disabled={answers[question!.id] === undefined}
                >
                  Continue ▶
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function TextInput({ question, onSubmit, initial }: { question: { placeholder?: string }; onSubmit: (v: string) => void; initial?: string }) {
  const [v, setV] = useState(initial ?? "");
  useEffect(() => { setV(initial ?? ""); }, [initial]);
  return (
    <div className="space-y-3">
      <textarea
        className="pixel-input min-h-[90px] resize-none"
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

function MediaNote({ scene, onContinue }: { scene: string; onContinue: () => void }) {
  return (
    <div className="crt min-h-screen relative overflow-hidden">
      <img src={scene} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-[color:var(--irish)]/45" />
      <HomeButton />
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="dialogue-box max-w-md sm:max-w-lg !p-5">
          <p className="font-pixel text-[11px] text-[color:var(--fire)] mb-2">★ BEFORE YOU BEGIN</p>
          <p className="text-[20px] sm:text-[22px] leading-[1.4] text-[color:var(--irish)]">
            Take a moment to think about how much media violence is part of your life.
            That includes films, television, online videos, social media and video games, Please indicate how often you encounter each type of content.
          </p>
          <p className="mt-3 text-[18px] sm:text-[20px] leading-[1.4] text-[color:var(--irish)]/85">
            There are no right or wrong answers. Just answer honestly.
          </p>
          <div className="mt-5">
            <button className="pixel-btn" onClick={onContinue}>I'm ready ▶</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function RestStop({ scene, onYes, onLater }: { scene: string; onYes: () => void; onLater: () => void }) {
  return (
    <div className="crt min-h-screen relative overflow-hidden">
      <img src={scene} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-[color:var(--irish)]/45" />
      <HomeButton />
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="dialogue-box max-w-md sm:max-w-lg !p-5">
          <p className="font-pixel text-[11px] text-[color:var(--fire)] mb-2">★ INNKEEPER</p>
          <p className="text-[20px] sm:text-[22px] leading-[1.4] text-[color:var(--irish)]">
            Long road behind you, traveler. Rest your boots by the hearth a while.
          </p>
          <p className="mt-3 text-[18px] sm:text-[20px] leading-[1.4] text-[color:var(--irish)]/85">
            While you warm up… may I ask a few small questions? Nothing serious — just friendly tavern talk.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className="pixel-btn" onClick={onYes}>Yes, ask away ▶</button>
            <button className="pixel-btn pixel-btn-ghost" onClick={onLater}>Maybe later</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChapterIntro({
  chapter,
  index,
  total,
  onContinue,
}: {
  chapter: { title: string; subtitle: string; scene: string };
  index: number;
  total: number;
  onContinue: () => void;
}) {
  return (
    <div className="crt min-h-screen relative overflow-hidden">
      <img src={chapter.scene} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-[color:var(--irish)]/45" />
      <HomeButton />
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="pixel-panel max-w-md sm:max-w-lg text-center !p-5">
          <p className="font-pixel text-[11px] text-[color:var(--fire)] mb-2">
            CHAPTER {index + 1} OF {total}
          </p>
          <h2 className="font-pixel text-[15px] sm:text-[18px] text-[color:var(--irish)] leading-relaxed">
            {chapter.title}
          </h2>
          <p className="mt-3 text-[20px] text-[color:var(--irish)]/80">{chapter.subtitle}</p>
          <div className="mt-5">
            <button onClick={onContinue} className="pixel-btn">Walk forward ▶</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function JourneyMap({ chapters, currentChapter, percent }: { chapters: { id: string; title: string }[]; currentChapter: number; percent: number }) {
  return (
    <div className="pixel-panel-sm !p-2.5 max-w-2xl mx-auto bg-[color:var(--parchment)]/95">
      <div className="flex items-center justify-between mb-2">
        <p className="font-pixel text-[10px] text-[color:var(--irish)]">⌖ JOURNEY</p>
        <p className="font-pixel text-[10px] text-[color:var(--irish)]/70">{percent}%</p>
      </div>
      <div className="flex items-center gap-2">
        {chapters.map((c, i) => (
          <div key={c.id} className="flex items-center flex-1 last:flex-none">
            <div
              className={`w-6 h-6 shrink-0 border-[3px] border-[color:var(--irish)] grid place-items-center ${
                i < currentChapter ? "bg-[color:var(--fire)]" : i === currentChapter ? "bg-[color:var(--christine)] anim-float" : "bg-[#fff8e6]"
              }`}
              title={c.title}
            >
              <span className="font-pixel text-[8px] text-white">{i < currentChapter ? "✓" : i + 1}</span>
            </div>
            {i < chapters.length - 1 && (
              <div className="flex-1 h-[6px] mx-1 bg-[#fff8e6] border-2 border-[color:var(--irish)] relative overflow-hidden">
                <div
                  className="h-full bg-[color:var(--christine)]"
                  style={{ width: i < currentChapter ? "100%" : i === currentChapter ? `${Math.min(100, percent * chapters.length - i * 100)}%` : "0%" }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
