/**
 * Optional enhancement layer. If GROQ_API_KEY is set in .env, we ask a
 * fast free-tier Groq model (Llama 3.1) to rewrite the opening line and
 * give 3 punchy suggestions. The app works fully without this — the
 * rule-based analyzer in contentAnalyzer.js always runs regardless.
 */
async function getLlmSuggestions(text, analysis) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  const prompt = `You are a social media copy editor. Given this post, return ONLY valid JSON
with this exact shape, no markdown fences, no preamble:
{
  "improvedHook": "a stronger 1-sentence opening line for this post",
  "suggestions": ["short actionable tip 1", "short actionable tip 2", "short actionable tip 3"]
}

Post:
"""${text.slice(0, 2000)}"""

Known issues already detected by rules: ${analysis.suggestions
    .map((s) => s.type)
    .join(", ") || "none"}. Don't repeat these verbatim — add fresh, specific advice.`;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.6,
      max_tokens: 400,
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq API returned ${response.status}`);
  }

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content || "";
  const cleaned = raw.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    return { improvedHook: null, suggestions: [], raw: cleaned };
  }
}

module.exports = { getLlmSuggestions };
