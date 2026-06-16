import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/intake")({
  head: () => ({
    meta: [
      { title: "Traveler's Scroll — PsychQuest" },
      { name: "description", content: "Tell us a little about yourself before you begin the journey." },
    ],
  }),
  component: Intake,
});

type Form = {
  fullName: string;
  age: string;
  gender: string;
  email: string;
  occupation: string;
};

function Intake() {
  const navigate = useNavigate();
  const [form, setForm] = useState<Form>({ fullName: "", age: "", gender: "", email: "", occupation: "" });
  const [err, setErr] = useState<string | null>(null);

  function update<K extends keyof Form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName.trim() || !form.age.trim() || !form.email.trim()) {
      setErr("Please fill in name, age, and email to continue.");
      return;
    }
    sessionStorage.setItem("pq_participant", JSON.stringify(form));
    sessionStorage.setItem("pq_answers", JSON.stringify({}));
    navigate({ to: "/journey" });
  }

  return (
    <div className="crt min-h-screen bg-[color:var(--parchment)] py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <p className="font-pixel text-[10px] text-[color:var(--fire)] mb-2">✎ TRAVELER'S SCROLL</p>
          <h1 className="font-pixel text-[18px] sm:text-[22px] text-[color:var(--irish)]">Before you set out…</h1>
          <p className="mt-3 text-[20px] text-[color:var(--irish)]/80">
            A few small details. Your answers stay private.
          </p>
        </div>

        <form onSubmit={submit} className="pixel-panel space-y-5">
          <Field label="Full Name" required>
            <input className="pixel-input" value={form.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder="What shall we call you?" />
          </Field>

          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Age" required>
              <input type="number" min={1} className="pixel-input" value={form.age} onChange={(e) => update("age", e.target.value)} placeholder="e.g. 28" />
            </Field>
            <Field label="Gender (optional)">
              <select className="pixel-input" value={form.gender} onChange={(e) => update("gender", e.target.value)}>
                <option value="">Prefer not to say</option>
                <option>Woman</option>
                <option>Man</option>
                <option>Non-binary</option>
                <option>Self-describe</option>
              </select>
            </Field>
          </div>

          <Field label="Email Address" required>
            <input type="email" className="pixel-input" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="traveler@village.town" />
          </Field>

          <Field label="Occupation (optional)">
            <input className="pixel-input" value={form.occupation} onChange={(e) => update("occupation", e.target.value)} placeholder="Farmer, scholar, wanderer…" />
          </Field>

          {err && (
            <div className="pixel-panel-sm !bg-[color:var(--mac)]">
              <p className="font-pixel text-[10px] text-[color:var(--irish)]">! {err}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" className="pixel-btn">Begin Journey ▶</button>
            <button type="button" onClick={() => history.back()} className="pixel-btn pixel-btn-ghost">← Back</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="font-pixel text-[10px] text-[color:var(--irish)] mb-2 inline-block">
        {label.toUpperCase()} {required && <span className="text-[color:var(--fire)]">*</span>}
      </span>
      {children}
    </label>
  );
}
