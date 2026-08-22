const CTA_PHRASES = [
  "comment below",
  "tag a friend",
  "share this",
  "let me know",
  "drop a",
  "click the link",
  "link in bio",
  "swipe up",
  "double tap",
  "follow for more",
  "save this",
  "dm me",
  "what do you think",
  "sign up",
  "learn more",
];

const FILLER_WORDS = [
  "very",
  "really",
  "just",
  "actually",
  "basically",
  "literally",
  "in order to",
  "kind of",
  "sort of",
];

const PLATFORM_LIMITS = {
  "X / Twitter": 280,
  "Instagram caption (visible before 'more')": 125,
  "LinkedIn (visible before 'see more')": 210,
};

function countSyllables(word) {
  word = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!word) return 0;
  const matches = word.match(/[aeiouy]+/g);
  let count = matches ? matches.length : 1;
  if (word.endsWith("e")) count -= 1;
  return Math.max(count, 1);
}

function fleschReadingEase(text, sentenceCount, wordCount) {
  const words = text.match(/[A-Za-z']+/g) || [];
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
  if (sentenceCount === 0 || wordCount === 0) return null;
  const score =
    206.835 -
    1.015 * (wordCount / sentenceCount) -
    84.6 * (syllables / wordCount);
  return Math.round(score);
}

function readabilityLabel(score) {
  if (score === null) return "N/A";
  if (score >= 80) return "Very easy";
  if (score >= 60) return "Easy";
  if (score >= 40) return "Fairly difficult";
  return "Difficult";
}

function analyzeContent(rawText) {
  const text = rawText.trim();
  const words = text.match(/\b[\w'-]+\b/g) || [];
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0);
  const hashtags = [...new Set((text.match(/#[\w]+/g) || []))];
  const mentions = [...new Set((text.match(/@[\w.]+/g) || []))];
  const links = [...new Set((text.match(/https?:\/\/\S+/g) || []))];
  const emojiMatches =
    text.match(
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu
    ) || [];
  const questionCount = (text.match(/\?/g) || []).length;
  const allCapsWords = words.filter(
    (w) => w.length > 3 && w === w.toUpperCase() && /[A-Z]/.test(w)
  );

  const wordCount = words.length;
  const charCount = text.length;
  const sentenceCount = sentences.length || 1;
  const avgWordsPerSentence = Math.round((wordCount / sentenceCount) * 10) / 10;
  const readScore = fleschReadingEase(text, sentenceCount, wordCount);

  const foundCta = CTA_PHRASES.filter((p) =>
    text.toLowerCase().includes(p)
  );
  const fillerHits = FILLER_WORDS.filter((f) =>
    new RegExp(`\\b${f}\\b`, "i").test(text)
  );

  const firstSentence = sentences[0] || "";
  const opensWithHook =
    /^\s*(\d|["'“‘]|why|how|what|imagine|stop|did you know)/i.test(
      firstSentence
    ) || firstSentence.trim().endsWith("?");

  const suggestions = [];

  // Length vs platform truncation
  Object.entries(PLATFORM_LIMITS).forEach(([platform, limit]) => {
    if (charCount > limit) {
      suggestions.push({
        type: "length",
        severity: "warn",
        message: `This post is ${charCount} characters — it will be truncated on ${platform} (limit ~${limit}). Put your hook in the first ${limit} characters.`,
      });
    }
  });

  // Hashtags
  if (hashtags.length === 0) {
    suggestions.push({
      type: "hashtags",
      severity: "improve",
      message:
        "No hashtags found. Add 2–5 relevant hashtags to improve discoverability.",
    });
  } else if (hashtags.length > 8) {
    suggestions.push({
      type: "hashtags",
      severity: "warn",
      message: `${hashtags.length} hashtags detected — that can read as spammy. 3–5 targeted hashtags usually perform better.`,
    });
  } else {
    suggestions.push({
      type: "hashtags",
      severity: "good",
      message: `${hashtags.length} hashtag(s) used — a healthy amount.`,
    });
  }

  // CTA
  if (foundCta.length === 0 && questionCount === 0) {
    suggestions.push({
      type: "cta",
      severity: "improve",
      message:
        "No call-to-action or question detected. Ending with a question or a clear ask (e.g. \"comment below\") tends to lift replies.",
    });
  } else {
    suggestions.push({
      type: "cta",
      severity: "good",
      message: "Post includes a call-to-action or question — good for driving engagement.",
    });
  }

  // Hook
  if (!opensWithHook) {
    suggestions.push({
      type: "hook",
      severity: "improve",
      message:
        "The opening line is generic. Try starting with a number, a question, or a bold claim to stop the scroll.",
    });
  }

  // Readability
  if (readScore !== null && readScore < 50) {
    suggestions.push({
      type: "readability",
      severity: "warn",
      message: `Readability score is ${readScore} (${readabilityLabel(
        readScore
      )}). Shorten sentences and swap complex words for simpler ones — social captions read best at a 6th–8th grade level.`,
    });
  }

  // Sentence length
  if (avgWordsPerSentence > 22) {
    suggestions.push({
      type: "sentence-length",
      severity: "warn",
      message: `Average sentence length is ${avgWordsPerSentence} words. Break long sentences up — short, punchy lines perform better on social.`,
    });
  }

  // Filler words
  if (fillerHits.length > 0) {
    suggestions.push({
      type: "filler",
      severity: "improve",
      message: `Filler words detected (${fillerHits.join(
        ", "
      )}). Trimming these tightens the copy.`,
    });
  }

  // All caps
  if (allCapsWords.length > 2) {
    suggestions.push({
      type: "caps",
      severity: "warn",
      message: `${allCapsWords.length} ALL-CAPS words found. Overuse can look like shouting — reserve caps for 1 key word.`,
    });
  }

  // Emoji
  if (emojiMatches.length === 0) {
    suggestions.push({
      type: "emoji",
      severity: "improve",
      message:
        "No emoji used. A well-placed emoji or two can add tone and break up text visually.",
    });
  } else if (emojiMatches.length > 8) {
    suggestions.push({
      type: "emoji",
      severity: "warn",
      message: `${emojiMatches.length} emoji detected — that's a lot. 2–4 well-placed emoji usually reads cleaner.`,
    });
  }

  // Raw links
  if (links.length > 0) {
    suggestions.push({
      type: "links",
      severity: "warn",
      message:
        "Raw links can suppress reach on some platforms' algorithms. Consider \"link in bio\" instead of pasting the URL directly.",
    });
  }

  return {
    stats: {
      wordCount,
      charCount,
      sentenceCount,
      avgWordsPerSentence,
      hashtagCount: hashtags.length,
      mentionCount: mentions.length,
      linkCount: links.length,
      emojiCount: emojiMatches.length,
      questionCount,
      readabilityScore: readScore,
      readabilityLabel: readabilityLabel(readScore),
    },
    tokens: {
      hashtags,
      mentions,
      links,
    },
    suggestions,
  };
}

module.exports = { analyzeContent };
