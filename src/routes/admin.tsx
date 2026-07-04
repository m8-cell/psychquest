import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { HomeButton } from "@/components/HomeButton";
import { ASSESSMENT as DEFAULT_ASSESSMENT } from "@/lib/assessment";
import type { Question, Chapter } from "@/lib/assessment";
import { KEYS, readJSON, saveCustomQuestions, resetCustomQuestions, loadAssessment, type CustomQuestionsMap, fetchAssessment } from "@/lib/storage";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Innkeeper's Ledger — PsychQuest" },
      { name: "description", content: "Admin-only access to all collected responses." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

const ADMIN_PASS = import.meta.env.VITE_ADMIN_PASS ?? "innkeeper";

type Submission = {
  id: string;
  submittedAt: string;
  durationMs?: number | null;
  durationReadable?: string | null;
  participant: Record<string, string | undefined>;
  answers: Record<string, string | number>;
  feedback: Record<string, unknown>;
};

type Tab = "data" | "questions";

function Admin() {
  const [pass, setPass] = useState("");
  const [ok, setOk] = useState(false);
  const [records, setRecords] = useState<Submission[]>([]);
  const [tab, setTab] = useState<Tab>("data");

  useEffect(() => {
    const loginTime = sessionStorage.getItem("pq_admin_login_time");
    const isOk = sessionStorage.getItem(KEYS.adminOk) === "1";
    if (isOk && loginTime) {
      const elapsed = Date.now() - Number(loginTime);
      const thirtyMinutes = 30 * 60 * 1000;
      if (elapsed < thirtyMinutes) {
        setOk(true);
      } else {
        sessionStorage.removeItem(KEYS.adminOk);
        sessionStorage.removeItem("pq_admin_login_time");
      }
    }
  }, []);

  useEffect(() => {
    if (!ok) return;
    supabase
      .from("submissions")
      .select("*")
      .order("submitted_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          console.error("Failed to load submissions:", error.message);
          setRecords([]);
          return;
        }
        const mapped: Submission[] = (data || []).map((row) => ({
          id: row.id,
          submittedAt: row.submitted_at,
          durationMs: row.duration_ms,
          durationReadable: row.duration_ms != null ? formatDuration(row.duration_ms) : null,
          participant: row.participant || {},
          answers: row.answers || {},
          feedback: row.feedback || {},
        }));
        setRecords(mapped);
      });
  }, [ok]);

  function tryLogin(e: React.FormEvent) {
    e.preventDefault();
    if (pass === ADMIN_PASS) {
      sessionStorage.setItem(KEYS.adminOk, "1");
      sessionStorage.setItem("pq_admin_login_time", String(Date.now()));
      setOk(true);
    } else alert("Nice try, don't do that.");
  }

  async function downloadExcel() {
    const assessment = await fetchAssessment();
    const qList = assessment.chapters.flatMap((c) => c.questions);
    const rows = records.map((r) => {
      const p = r.participant || {};
      const f = (r.feedback || {}) as Record<string, unknown>;
      const row: Record<string, unknown> = {
        ID: r.id,
        SubmittedAt: r.submittedAt,
        DurationMs: r.durationMs ?? "",
        Duration: r.durationReadable ?? "",
        FullName: p.fullName ?? "",
        Age: p.age ?? "",
        Gender: p.gender ?? "",
        Email: p.email ?? "",
        Occupation: p.occupation ?? "",
      };
      for (const q of qList) {
        row[`${q.id} — ${q.prompt}`] = r.answers?.[q.id] ?? "";
      }
      row["feedback_single"] = (f.single as string) ?? "";
      row["feedback_fight"] = (f.fight as string) ?? "";
      row["feedback_open"] = (f.openFeedback as string) ?? "";
      return row;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Responses");
    XLSX.writeFile(wb, "psychquest-responses.xlsx");
  }

  function clearAll() {
    if (!confirm("Delete ALL collected responses? This cannot be undone.")) return;
    localStorage.removeItem(KEYS.archive);
    setRecords([]);
  }

  async function deleteOne(id: string) {
    if (!confirm("Permanently delete this response? This cannot be undone.")) return;
    const { error } = await supabase.from("submissions").delete().eq("id", id);
    if (error) {
      alert("Failed to delete: " + error.message);
      return;
    }
    setRecords((rs) => rs.filter((r) => r.id !== id));
  }

  function logout() {
    sessionStorage.removeItem(KEYS.adminOk);
    sessionStorage.removeItem("pq_admin_login_time");
    setOk(false);
    setPass("");
  }

  if (!ok) {
    return (
      <div className="crt min-h-screen bg-[color:var(--parchment)] grid place-items-center px-4">
        <HomeButton />
        <form onSubmit={tryLogin} className="pixel-panel w-full max-w-sm text-center">
          <p className="font-pixel text-[12px] text-[color:var(--fire)] mb-3">⚿ INNKEEPER'S LEDGER</p>
          <h1 className="font-pixel text-[16px] text-[color:var(--irish)] mb-4">Admin Access</h1>
          <input
            type="password"
            className="pixel-input"
            placeholder="Passphrase…"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            autoFocus
          />
          <div className="mt-4">
            <button type="submit" className="pixel-btn w-full">Unlock ▶</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="crt min-h-screen bg-[color:var(--parchment)] py-6 sm:py-8 px-3 sm:px-6">
      <HomeButton />
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 mb-5">
          <div className="min-w-0">
            <p className="font-pixel text-[11px] text-[color:var(--fire)] mb-2">⚿ INNKEEPER'S LEDGER</p>
            <h1 className="font-pixel text-[16px] sm:text-[20px] text-[color:var(--irish)] truncate">
              {records.length} response{records.length === 1 ? "" : "s"} collected
            </h1>
          </div>
          <button onClick={logout} className="pixel-btn pixel-btn-ghost shrink-0 !text-[10px] !py-2 !px-3">Lock</button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          <button onClick={() => setTab("data")} className={`pixel-btn !text-[11px] !py-2 !px-3 ${tab !== "data" ? "pixel-btn-ghost" : ""}`}>📜 Data</button>
          <button onClick={() => setTab("questions")} className={`pixel-btn !text-[11px] !py-2 !px-3 ${tab !== "questions" ? "pixel-btn-ghost" : ""}`}>✎ Questions</button>
        </div>

        {tab === "data" && (
          <>
            <div className="pixel-panel !p-4 mb-6">
              <p className="font-pixel text-[11px] text-[color:var(--irish)] mb-3">EXPORT</p>
              <div className="flex flex-wrap gap-3">
                <button onClick={downloadExcel} className="pixel-btn">⬇ Download Excel (.xlsx)</button>
                <button onClick={clearAll} className="pixel-btn pixel-btn-ghost">✕ Clear All</button>
              </div>
            </div>

            <div className="space-y-3">
              {records.length === 0 && (
                <div className="pixel-panel-sm text-center">
                  <p className="text-[20px] text-[color:var(--irish)]">No responses yet.</p>
                </div>
              )}
              {records.map((r) => {
                const p = r.participant || {};
                return (
                  <details key={r.id} className="pixel-panel-sm">
                    <summary className="cursor-pointer font-pixel text-[11px] text-[color:var(--irish)] flex items-center justify-between gap-2">
                      <span className="truncate">
                        {p.fullName || "Unknown"} · {p.email || "—"} · {new Date(r.submittedAt).toLocaleString()}{r.durationReadable ? ` · ⏱ ${r.durationReadable}` : ""}
                      </span>
                      <button
                        onClick={(e) => { e.preventDefault(); deleteOne(r.id); }}
                        className="pixel-btn pixel-btn-ghost !text-[10px] !py-1 !px-2 shrink-0"
                        title="Delete this response"
                      >
                        DELETE
                      </button>
                    </summary>
                    <div className="mt-3 text-[16px] sm:text-[18px] text-[color:var(--irish)] space-y-2">
                      <p><strong>Age:</strong> {p.age || "—"} · <strong>Gender:</strong> {p.gender || "—"} · <strong>Occupation:</strong> {p.occupation || "—"}</p>
                      <pre className="bg-[#fff8e6] border-[2px] border-[color:var(--irish)] p-3 text-[13px] whitespace-pre-wrap break-words">
{JSON.stringify({ duration: r.durationReadable, answers: r.answers, feedback: r.feedback }, null, 2)}
                      </pre>
                    </div>
                  </details>
                );
              })}
            </div>
          </>
        )}

        {tab === "questions" && <QuestionEditor />}
      </div>
    </div>
  );
}

function formatDuration(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s`;
}

// -------------------- Question Editor --------------------

const DEFAULT_LIKERT = [
  { value: 1, label: "Strongly Disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly Agree" },
];

function QuestionEditor() {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    fetchAssessment(). then ((merged) => setChapters(merged.chapters));
  }, []);

  function update(chapterIdx: number, questions: Question[]) {
    setChapters((cs) => cs.map((c, i) => (i === chapterIdx ? { ...c, questions } : c)));
    setDirty(true);
  }

  async function saveAll() {
    const map: CustomQuestionsMap = {};
    for (const c of chapters) map[c.id] = c.questions;
    await saveCustomQuestions(map);
    setDirty(false);
    alert("Questions saved. ALL devices will now see them.");
  }

  async function resetAll() {
    if (!confirm("Reset all questions to the original defaults?")) return;
    await resetCustomQuestions();
    setChapters(DEFAULT_ASSESSMENT.chapters);
    setDirty(false);
  }

  return (
    <div>
      <div className="pixel-panel !p-4 mb-5 flex flex-wrap gap-3 items-center justify-between">
        <p className="font-pixel text-[11px] text-[color:var(--irish)]">EDIT ASSESSMENT QUESTIONS</p>
        <div className="flex gap-2">
          <button onClick={saveAll} disabled={!dirty} className={`pixel-btn !text-[11px] !py-2 !px-3 ${!dirty ? "opacity-50" : ""}`}>💾 Save</button>
          <button onClick={resetAll} className="pixel-btn pixel-btn-ghost !text-[11px] !py-2 !px-3">↺ Reset to Default</button>
        </div>
      </div>

      <div className="space-y-5">
        {chapters.map((c, ci) => (
          <ChapterEditor key={c.id} chapter={c} onChange={(qs) => update(ci, qs)} />
        ))}
      </div>
    </div>
  );
}

function ChapterEditor({ chapter, onChange }: { chapter: Chapter; onChange: (qs: Question[]) => void }) {
  const qs = chapter.questions;

  function updateQ(idx: number, patch: Partial<Question>) {
    const next = qs.map((q, i) => (i === idx ? ({ ...q, ...patch } as Question) : q));
    onChange(next);
  }
  function removeQ(idx: number) {
    if (!confirm("Delete this question?")) return;
    onChange(qs.filter((_, i) => i !== idx));
  }
  function addQ(type: Question["type"]) {
    const id = `${chapter.id}-${Date.now().toString(36)}`;
    let q: Question;
    if (type === "likert") q = { id, type: "likert", prompt: "New Likert question", scale: DEFAULT_LIKERT };
    else if (type === "choice") q = { id, type: "choice", prompt: "New choice question", options: ["Option A", "Option B"] };
    else q = { id, type: "text", prompt: "New open question", placeholder: "Type your answer…" };
    onChange([...qs, q]);
  }

  return (
    <div className="pixel-panel !p-4">
      <p className="font-pixel text-[11px] text-[color:var(--fire)] mb-3">{chapter.title}</p>
      <div className="space-y-3">
        {qs.map((q, qi) => (
          <div key={q.id} className="pixel-panel-sm !p-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-pixel text-[10px] text-[color:var(--irish)]/70">{q.type.toUpperCase()} · {q.id}</span>
              <button onClick={() => removeQ(qi)} className="pixel-btn pixel-btn-ghost !text-[10px] !py-1 !px-2">✕</button>
            </div>
            <textarea
              className="pixel-input min-h-[60px] resize-none text-[16px]"
              value={q.prompt}
              onChange={(e) => updateQ(qi, { prompt: e.target.value } as Partial<Question>)}
            />
            {q.type === "choice" && (
              <div className="mt-2 space-y-1.5">
                {q.options.map((opt, oi) => (
                  <div key={oi} className="flex gap-2">
                    <input
                      className="pixel-input text-[14px]"
                      value={opt}
                      onChange={(e) => {
                        const next = [...q.options];
                        next[oi] = e.target.value;
                        updateQ(qi, { options: next } as Partial<Question>);
                      }}
                    />
                    <button
                      className="pixel-btn pixel-btn-ghost !text-[10px] !py-1 !px-2"
                      onClick={() => updateQ(qi, { options: q.options.filter((_, i) => i !== oi) } as Partial<Question>)}
                    >✕</button>
                  </div>
                ))}
                <button
                  className="pixel-btn pixel-btn-ghost !text-[10px] !py-1 !px-2"
                  onClick={() => updateQ(qi, { options: [...q.options, "New option"] } as Partial<Question>)}
                >+ Add option</button>
              </div>
            )}
            {q.type === "text" && (
              <input
                className="pixel-input mt-2 text-[14px]"
                placeholder="Placeholder text…"
                value={q.placeholder ?? ""}
                onChange={(e) => updateQ(qi, { placeholder: e.target.value } as Partial<Question>)}
              />
            )}
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => addQ("likert")} className="pixel-btn !text-[10px] !py-2 !px-3">+ Likert</button>
        <button onClick={() => addQ("choice")} className="pixel-btn !text-[10px] !py-2 !px-3">+ Choice</button>
        <button onClick={() => addQ("text")} className="pixel-btn !text-[10px] !py-2 !px-3">+ Open Text</button>
      </div>
    </div>
  );
}