"use client";

import { useState } from "react";

type TabKey = "analyzer" | "logic" | "analogy";

const LOGIC_NAMES: string[] = [
  "Classical propositional logic",
  "Classical first-order logic",
  "Second-order logic",
  "Higher-order logic",
  "Syllogistic (Aristotelian term) logic",
  "Algebraic propositional logic",
  "Deductive logic",
  "Inductive logic",
  "Abductive logic",
  "Default logic",
  "Non-monotonic logic",
  "Probabilistic logic",
  "Bayesian logic",
  "Decision-theoretic logic",
  "Defeasible logic",
  "Informal logic",
  "Argumentation theory",
  "Critical thinking / fallacy logic",
  "Modal logic",
  "Alethic modal logic",
  "Temporal logic",
  "Deontic logic",
  "Epistemic logic",
  "Doxastic logic",
  "Dynamic epistemic logic",
  "Multi-modal logic",
  "Provability logic",
  "Intuitionistic logic",
  "Many-valued logic",
  "Three-valued logic",
  "Infinite-valued logic",
  "Fuzzy logic",
  "Paraconsistent logic",
  "Paracomplete logic",
  "Dialetheic logic",
  "Relevance logic",
  "Substructural logics",
  "Linear logic",
  "Affine logic",
  "Quantum logic",
  "Free logic",
  "Description logic",
  "Dynamic logic (program logic)",
  "Hoare logic",
  "Computability / recursion logic",
  "Sequent calculus systems",
  "Natural deduction systems",
  "Tableau / semantic tree systems",
  "Game-theoretic / dialogical logic",
  "Algebraic logic (Boolean / lattice)",
];

type AnalogySlide = {
  title: string;
  text: string;
  showCarsImage?: boolean;
  showBrakesImage?: boolean;
};

const ANALOGY_SLIDES: AnalogySlide[] = [
  {
    title: "Analogy: The mechanic who can't name a car",
    text: "We use this analogy to show why 'logic' isn't a magic word: it’s a skill set.",
  },
  {
    title: "Step 1",
    text: "Imagine someone loudly claiming to be a master mechanic.",
  },
  {
    title: "Step 2",
    text: "You ask them to name a type of car. They can't.",
  },
  {
    title: "Step 3",
    text: "You show them five objects. They can't even pick out which ones are cars.",
    showCarsImage: true,
  },
  {
    title: "Step 4",
    text: "You would not let that person touch your brakes.",
    showBrakesImage: true,
  },
  {
    title: "Step 5",
    text: "Treat 'logic' the same way.",
  },
  {
    title: "Step 6",
    text: "If someone keeps appealing to 'logic' but can't explain what kind of logic system they mean...",
  },
  {
    title: "Step 7",
    text: "…or name basic parts of an argument (premise, conclusion, validity, soundness)…",
  },
  {
    title: "Step 8",
    text:
      "…then 'logic' is just a buzzword for them, not a real tool. If you wouldn’t trust that mechanic " +
      "with your car, don’t blindly trust a person who uses the word 'logic' but can’t recognize a simple syllogism.",
  },
];

function parseSummaryLine(summaryLine: string) {
  const text = summaryLine.replace(/^SUMMARY:/, "").trim();
  const parts = text
    .split(";")
    .map((p) => p.trim())
    .filter(Boolean);

  const result: Record<string, string> = {};
  for (const p of parts) {
    const [k, v] = p.split("=", 2);
    if (k && v) {
      result[k.trim().toLowerCase()] = v.trim();
    }
  }

  const validity = result["validity"] ?? "Unknown";
  const soundness = result["soundness"] ?? "Unknown";
  const issues = result["issues"] ?? "None";
  return { validity, soundness, issues };
}

function formatHeadingSummary(
  validity: string,
  soundness: string,
  issues: string
) {
  const v = validity.trim().toLowerCase();
  const s = soundness.trim().toLowerCase();
  let issuesText = issues.trim();

  if (["none", "no issues", "no issue", ""].includes(issuesText.toLowerCase())) {
    issuesText = "";
  }

  if (v === "valid" && s === "sound" && !issuesText) {
    return "Valid and sound. No issues detected.";
  }

  const parts: string[] = [];

  if (issuesText) {
    parts.push(issuesText.replace(/\.$/, ""));
  }

  if (s === "unsound") {
    parts.push("unsound");
  } else if (s === "unknown") {
    parts.push("soundness unknown");
  }

  if (v === "valid") {
    parts.push("but still technically valid");
  } else if (v === "invalid") {
    parts.push("invalid");
  }

  if (!parts.length) {
    return "See detailed analysis.";
  }

  const text = parts.join("; ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function processAnalysis(analysis: string) {
  let validity = "Unknown";
  let soundness = "Unknown";
  let issues = "None";
  let heading = "See detailed analysis.";
  let details = analysis;

  const lines = analysis.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith("SUMMARY:")) {
      const parsed = parseSummaryLine(line);
      validity = parsed.validity;
      soundness = parsed.soundness;
      issues = parsed.issues;
      heading = formatHeadingSummary(validity, soundness, issues);
      details = lines.slice(i + 1).join("\n").trim();
      return { validity, soundness, issues, heading, details };
    }
  }

  return { validity, soundness, issues, heading, details };
}

function renderDetails(details: string) {
  const lines = details.split("\n");

  return (
    <div className="mt-1 whitespace-pre-wrap text-lg bg-slate-50 border border-slate-200 rounded-md p-3">
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        if (trimmed === "") {
          return <p key={idx}>&nbsp;</p>;
        }

        // Bold numbered section headers like "1. Structure:"
        const headerMatch = trimmed.match(/^(\d+\.\s.*)$/);
        if (headerMatch) {
          return (
            <p key={idx} className="font-semibold">
              {headerMatch[1]}
            </p>
          );
        }

        return <p key={idx}>{line}</p>;
      })}
    </div>
  );
}

export default function HomePage() {
  const [tab, setTab] = useState<TabKey>("analyzer");

  const [premises, setPremises] = useState<string[]>(["", ""]);
  const [premisesExpanded, setPremisesExpanded] = useState<boolean[]>([
    false,
    false,
  ]);

  const [conclusions, setConclusions] = useState<string[]>([""]);
  const [conclusionsExpanded, setConclusionsExpanded] = useState<boolean[]>([
    false,
  ]);

  const [loading, setLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisHeading, setAnalysisHeading] = useState<string | null>(null);
  const [validity, setValidity] = useState("Unknown");
  const [soundness, setSoundness] = useState("Unknown");
  const [issues, setIssues] = useState("None");
  const [details, setDetails] = useState<string | null>(null);

  const [slideIndex, setSlideIndex] = useState(0);

  const handlePremiseChange = (index: number, value: string) => {
    const next = [...premises];
    next[index] = value;
    setPremises(next);
  };

  const addPremise = () => {
    if (premises.length >= 10) return;
    setPremises([...premises, ""]);
    setPremisesExpanded((prev) => [...prev, false]);
  };

  const removePremise = (index: number) => {
    if (premises.length <= 1) return;
    const nextPremises = premises.filter((_, i) => i !== index);
    const nextExpanded = premisesExpanded.filter((_, i) => i !== index);
    setPremises(nextPremises);
    setPremisesExpanded(nextExpanded);
  };

  const togglePremiseExpanded = (index: number) => {
    setPremisesExpanded((prev) =>
      prev.map((v, i) => (i === index ? !v : v))
    );
  };

  const handleConclusionChange = (index: number, value: string) => {
    const next = [...conclusions];
    next[index] = value;
    setConclusions(next);
  };

  const addConclusion = () => {
    if (conclusions.length >= 5) return;
    setConclusions([...conclusions, ""]);
    setConclusionsExpanded((prev) => [...prev, false]);
  };

  const removeConclusion = (index: number) => {
    if (conclusions.length <= 1) return;
    const nextConclusions = conclusions.filter((_, i) => i !== index);
    const nextExpanded = conclusionsExpanded.filter((_, i) => i !== index);
    setConclusions(nextConclusions);
    setConclusionsExpanded(nextExpanded);
  };

  const toggleConclusionExpanded = (index: number) => {
    setConclusionsExpanded((prev) =>
      prev.map((v, i) => (i === index ? !v : v))
    );
  };

  const handleAnalyze = async () => {
    setAnalysisError(null);
    setAnalysisHeading(null);
    setDetails(null);

    const nonEmptyPremises = premises.map((p) => p.trim()).filter(Boolean);
    const nonEmptyConclusions = conclusions
      .map((c) => c.trim())
      .filter(Boolean);

    if (nonEmptyPremises.length === 0) {
      setAnalysisError("Please enter at least one premise.");
      return;
    }
    if (nonEmptyConclusions.length === 0) {
      setAnalysisError("Please enter at least one conclusion.");
      return;
    }

    const combinedConclusion =
      nonEmptyConclusions.length === 1
        ? nonEmptyConclusions[0]
        : nonEmptyConclusions.map((c, i) => `${i + 1}. ${c}`).join("\n");

    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          premises: nonEmptyPremises,
          conclusion: combinedConclusion,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Request failed.");
      }

      const data = await res.json();
      const analysis: string = data.analysis ?? "";

      const processed = processAnalysis(analysis);
      setAnalysisHeading(processed.heading);
      setValidity(processed.validity);
      setSoundness(processed.soundness);
      setIssues(processed.issues);
      setDetails(processed.details || analysis);
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || "Error analyzing argument.");
    } finally {
      setLoading(false);
    }
  };

  const currentSlide = ANALOGY_SLIDES[slideIndex];

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center px-2 py-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-4 space-y-4 text-base">
        <h1 className="text-2xl font-bold text-center">
          Deconstruction Zone – Logic Toolkit
        </h1>

        {/* Tabs */}
        <div className="flex bg-slate-100 rounded-full p-1 text-sm font-medium">
          {[
            { key: "analyzer" as TabKey, label: "Argument Analyzer" },
            { key: "analogy" as TabKey, label: "Mechanic Analogy" },
            { key: "logic" as TabKey, label: "Logic Systems" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={
                "flex-1 py-1.5 px-2 rounded-full transition " +
                (tab === t.key
                  ? "bg-white shadow text-slate-900"
                  : "text-slate-600 hover:text-slate-900")
              }
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Argument Analyzer – larger text */}
        {tab === "analyzer" && (
          <section className="space-y-4 text-lg">
            <h2 className="text-xl font-semibold">Argument Analyzer</h2>

            {/* Premises */}
            <div className="space-y-2">
              {premises.map((p, idx) => {
                const expanded = premisesExpanded[idx] ?? false;
                return (
                  <div key={idx} className="flex gap-2 items-start">
                    {expanded ? (
                      <textarea
                        value={p}
                        onChange={(e) =>
                          handlePremiseChange(idx, e.target.value)
                        }
                        placeholder={`Premise ${idx + 1}`}
                        rows={3}
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    ) : (
                      <input
                        type="text"
                        value={p}
                        onChange={(e) =>
                          handlePremiseChange(idx, e.target.value)
                        }
                        placeholder={`Premise ${idx + 1}`}
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    )}

                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => togglePremiseExpanded(idx)}
                        className="w-8 h-8 rounded-full bg-slate-200 text-slate-800 text-lg font-bold hover:bg-slate-300 flex items-center justify-center"
                        title={
                          expanded ? "Collapse premise box" : "Expand premise box"
                        }
                      >
                        ⤢
                      </button>
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => removePremise(idx)}
                          className="w-8 h-8 rounded-full bg-slate-200 text-slate-800 text-lg font-bold hover:bg-slate-300 flex items-center justify-center"
                          title="Remove premise"
                        >
                          −
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add premise button – 1/3 width, left aligned */}
            <div className="flex justify-start">
              <button
                type="button"
                onClick={addPremise}
                className="w-1/3 min-w-[150px] rounded-full bg-blue-600 text-white text-sm font-semibold py-1.5 hover:bg-blue-700"
              >
                Add premise
              </button>
            </div>

            {/* Conclusions */}
            <div className="space-y-2 mt-4">
              {conclusions.map((c, idx) => {
                const expanded = conclusionsExpanded[idx] ?? false;
                return (
                  <div key={idx} className="flex gap-2 items-start">
                    {expanded ? (
                      <textarea
                        value={c}
                        onChange={(e) =>
                          handleConclusionChange(idx, e.target.value)
                        }
                        placeholder={
                          conclusions.length === 1
                            ? "Conclusion"
                            : `Conclusion ${idx + 1}`
                        }
                        rows={3}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    ) : (
                      <input
                        type="text"
                        value={c}
                        onChange={(e) =>
                          handleConclusionChange(idx, e.target.value)
                        }
                        placeholder={
                          conclusions.length === 1
                            ? "Conclusion"
                            : `Conclusion ${idx + 1}`
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    )}
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => toggleConclusionExpanded(idx)}
                        className="w-8 h-8 rounded-full bg-slate-200 text-slate-800 text-lg font-bold hover:bg-slate-300 flex items-center justify-center"
                        title={
                          expanded
                            ? "Collapse conclusion box"
                            : "Expand conclusion box"
                        }
                      >
                        ⤢
                      </button>
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => removeConclusion(idx)}
                          className="w-8 h-8 rounded-full bg-slate-200 text-slate-800 text-lg font-bold hover:bg-slate-300 flex items-center justify-center"
                          title="Remove conclusion"
                        >
                            −
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add conclusion button – 1/3 width, left aligned */}
            <div className="flex justify-start">
              <button
                type="button"
                onClick={addConclusion}
                className="w-1/3 min-w-[150px] rounded-full bg-blue-600 text-white text-sm font-semibold py-1.5 hover:bg-blue-700"
              >
                Add conclusion
              </button>
            </div>

            {/* Analyze button – stays full width */}
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full rounded-full bg-blue-600 text-white text-lg font-semibold py-2 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? "Analyzing..." : "Analyze argument"}
            </button>

            {analysisError && (
              <p className="text-lg text-red-600">{analysisError}</p>
            )}

            {analysisHeading && (
              <div className="mt-2 space-y-1">
                <h3 className="text-xl font-semibold">
                  Analysis — {analysisHeading}
                </h3>
                <p>
                  <span className="font-semibold">Validity:</span> {validity}
                </p>
                <p>
                  <span className="font-semibold">Soundness:</span> {soundness}
                </p>
                <p>
                  <span className="font-semibold">Fallacies / issues:</span>{" "}
                  {["none", ""].includes(issues.toLowerCase())
                    ? "None"
                    : issues}
                </p>

                {details && (
                  <details className="mt-1">
                    <summary className="font-semibold cursor-pointer">
                      Detailed analysis
                    </summary>
                    {renderDetails(details)}
                  </details>
                )}
              </div>
            )}
          </section>
        )}

        {/* Logic systems tab */}
        {tab === "logic" && (
          <section className="space-y-2">
            <h2 className="text-lg font-semibold">Many Logic Systems</h2>
            <p className="text-sm">
              <span className="font-semibold">There is no plain logic.</span>{" "}
              What people call "logic" is actually many different{" "}
              <span className="font-semibold">systems of logic.</span> This list
              is here to make that visible.
            </p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm mt-1">
              {LOGIC_NAMES.map((name) => (
                <div key={name} className="leading-tight">
                  • {name}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Analogy tab */}
        {tab === "analogy" && (
          <section className="space-y-3">
            <div className="flex justify-between text-sm">
              <button
                type="button"
                disabled={slideIndex === 0}
                onClick={() => setSlideIndex((i) => (i > 0 ? i - 1 : i))}
                className="px-2 py-1 rounded-full border border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ◀ Previous
              </button>
              <button
                type="button"
                disabled={slideIndex === ANALOGY_SLIDES.length - 1}
                onClick={() =>
                  setSlideIndex((i) =>
                    i < ANALOGY_SLIDES.length - 1 ? i + 1 : i
                  )
                }
                className="px-2 py-1 rounded-full border border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next ▶
              </button>
            </div>

            <div className="space-y-3">
              <h2 className="text-xl font-semibold">{currentSlide.title}</h2>
              <p className="text-lg">{currentSlide.text}</p>

              {currentSlide.showCarsImage && (
                <img
                  src="/mechanic_objects.png"
                  alt="Which of these are cars?"
                  className="w-full rounded-lg border border-slate-200 mt-1"
                />
              )}

              {currentSlide.showBrakesImage && (
                <img
                  src="/brakes_cross.png"
                  alt="Would you trust them with these brakes?"
                  className="w-full rounded-lg border border-slate-200 mt-1"
                />
              )}
            </div>

            <p className="text-xs text-center text-slate-400">
              Slide {slideIndex + 1} of {ANALOGY_SLIDES.length}
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
