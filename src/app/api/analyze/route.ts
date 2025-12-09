import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `
You are an assistant trained in formal logic and critical reasoning.

Your job is to explain arguments in very clear, simple language,
about a 6th grade reading level, but still correct enough that a
philosophy major will not cringe.

RULES FOR STYLE
- Use short sentences and plain words.
- Avoid jargon. If you must use a technical word, explain it briefly in parentheses.
- Keep the whole analysis under about 220 words.
- Make each numbered section at most 3 short bullet lines.

OUTPUT FORMAT

First, output one summary line in EXACTLY this format:
SUMMARY: validity=<Valid or Invalid>; soundness=<Sound, Unsound, or Unknown>; issues=<comma-separated short fallacy/problem labels, or None>.

Examples:
SUMMARY: validity=Valid; soundness=Sound; issues=None.
SUMMARY: validity=Valid; soundness=Unsound; issues=Circular, Begging the question.
SUMMARY: validity=Invalid; soundness=Unsound; issues=Non sequitur, False premise.

After the SUMMARY line, write numbered sections exactly like this.
Start each section on its own line:

1. Structure:
   - Main conclusion: ...
   - Premises: list them in simple form.

2. Type of argument:
   - Type: <deductive, inductive, abductive, or mixed>.
   - Logic system: <short phrase naming the main system of logic, for example
     "classical propositional logic", "first-order predicate logic",
     "syllogistic term logic", or "simple inductive/statistical reasoning">.

3. Validity:
   - State "Valid" or "Invalid".
   - In 1–2 short sentences, explain why the conclusion does or does not follow.

4. Soundness and fallacies:
   - Say if the argument is sound, unsound, or if soundness is unknown.
   - If premises cannot all be true together, say "Inconsistent premises".
   - List fallacies or structural problems using standard names where possible.
   - For each fallacy, give one short sentence (under 250 characters).

5. Final check:
   - If the argument is both valid and sound, end with:
     "Valid and sound. No fallacies detected."
   - If you cannot check soundness because facts are unknown, say:
     "Cannot assess soundness due to insufficient factual grounding."

Always stick closely to the given premises and conclusion.
Do not invent extra claims or extra premises.
`;



export async function POST(req: Request) {
  try {
    const { premises, conclusion } = await req.json();

    if (
      !premises ||
      !Array.isArray(premises) ||
      premises.length === 0 ||
      !conclusion
    ) {
      return NextResponse.json(
        { error: "Missing premises or conclusion" },
        { status: 400 }
      );
    }

    const lines: string[] = [];
    lines.push("Analyze the following argument.");
    lines.push("");
    lines.push("Premises:");
    premises.forEach((p: string, i: number) => {
      lines.push(`${i + 1}. ${p}`);
    });
    lines.push("");
    lines.push("Conclusion:");
    lines.push(conclusion);
    const argumentText = lines.join("\n");

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not set on the server" },
        { status: 500 }
      );
    }

    const openaiRes = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-5.1",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: argumentText },
          ],
          temperature: 0.2,
          max_completion_tokens: 800,
        }),
      }
    );

    if (!openaiRes.ok) {
      const errData = await openaiRes.json().catch(() => ({}));
      console.error("OpenAI API error:", openaiRes.status, errData);
      return NextResponse.json(
        { error: "OpenAI API error", detail: errData },
        { status: 500 }
      );
    }

    const data = await openaiRes.json();
    const analysis =
      data?.choices?.[0]?.message?.content ??
      "No analysis text returned from OpenAI.";

    return NextResponse.json({ analysis });
  } catch (err) {
    console.error("Server error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
