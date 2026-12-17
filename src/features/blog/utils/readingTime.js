/**
 * Bilingual Unicode-aware word counter and reading-time estimator (~190 wpm).
 */
export function analyzeReadingStats(htmlOrText = '') {
  const plain = String(htmlOrText || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = plain ? plain.match(/[\p{L}\p{N}]+/gu) || [] : [];
  const wordCount = words.length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 190));

  return { wordCount, readingTime };
}

export function formatReadingTimeLabel(minutes = 1, lang = 'en') {
  const mins = Math.max(1, Number(minutes) || 1);
  return lang === 'hi' ? `${mins} मिनट पढ़ें` : `${mins} min read`;
}
