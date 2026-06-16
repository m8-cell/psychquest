import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import cottage from "@/assets/scene-cottage.jpg";
import { ASSESSMENT, type Answers } from "@/lib/assessment";

export const Route = createFileRoute("/complete")({
  head: () => ({
    meta: [
      { title: "Journey's End — PsychQuest" },
      { name: "description", content: "Thank you for completing your reflection." },
    ],
  }),
  component: Complete,
});

function Complete() {
  const [answers, setAnswers] = useState<Answers>({});
  const [name, setName] = useState<string>("traveler");

  useEffect(() => {
    const a = sessionStorage.getItem("pq_answers");
    const p = sessionStorage.getItem("pq_participant");
    if (a) setAnswers(JSON.parse(a));
    if (p) {
      try {
        const parsed = JSON.parse(p);
        if (parsed.fullName) setName(parsed.fullName.split(" ")[0]);
      } catch {}
    }
  }, []);

  const summary = buildSummary(answers);

  return (
    <div className="crt min-h-screen relative overflow-hidden">
      <img src={cottage} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-[color:var(--irish)]/55" />

      <main className="relative z-10 max-w-2xl mx-auto px-4 py-12">
        <div className="text-center mb-6">
          <p className="font-pixel text-[10px] text-[color:var(--mac)] drop-shadow-[2px_2px_0_#663025]">
            ✦ JOURNEY COMPLETE ✦
          </p>
          <h1 className="font-pixel text-white text-[20px] sm:text-[28px] drop-shadow-[3px_3px_0_#663025] mt-3">
            Welcome to the hearth, {name}.
          </h1>
        </div>

        <div className="dialogue-box">
          <p className="font-pixel text-[10px] text-[color:var(--fire)] mb-3">★ INNKEEPER</p>
          <p className="text-[22px] leading-[1.5] text-[color:var(--irish)]">
            You've walked the whole path. Thank you for sharing your reflections —
            they belong to you alone.
          </p>

          <div className="mt-6 pixel-panel-sm !bg-[color:var(--mac)]/60">
            <p className="font-pixel text-[10px] text-[color:var(--irish)] mb-2">YOUR REFLECTION</p>
            <p className="text-[20px] text-[color:var(--irish)] leading-[1.5]">{summary}</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => downloadCSV(answers)} className="pixel-btn">⬇ Download CSV</button>
            <Link to="/" className="pixel-btn pixel-btn-ghost">↻ Start Over</Link>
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

function downloadCSV(answers: Answers) {
  const rows: string[] = ["question_id,prompt,response"];
  for (const c of ASSESSMENT.chapters) {
    for (const q of c.questions) {
      const v = answers[q.id] ?? "";
      const prompt = q.prompt.replace(/"/g, '""');
      const val = String(v).replace(/"/g, '""');
      rows.push(`"${q.id}","${prompt}","${val}"`);
    }
  }
  const blob = new Blob([rows.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "psychquest-responses.csv";
  a.click();
  URL.revokeObjectURL(url);
}
