/* =========================================================
   PrepStack - SPEECH ANALYSIS
   Analyzes transcribed answers for filler words, pacing, confidence
   ========================================================= */

const FILLER_WORDS = [
  'um', 'uh', 'like', 'you know', 'actually', 'basically',
  'literally', 'sort of', 'kind of', 'i mean', 'you see',
  'so', 'well', 'right', 'okay', 'hmm', 'uh-huh'
];

/**
 * Analyze a transcribed answer for speech metrics
 * @param {string} transcript - The transcribed speech text
 * @param {number} durationMs - Duration of the recording in milliseconds
 * @returns {object} Analysis results
 */
function analyzeSpeech(transcript, durationMs) {
  const words = transcript.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  const durationSec = durationMs / 1000;

  // Filler word detection
  const fillerResults = detectFillerWords(transcript);
  
  // Words per minute
  const wpm = durationSec > 0 ? Math.round((wordCount / durationSec) * 60) : 0;
  
  // Answer completeness score (0-100)
  const completeness = scoreCompleteness(wordCount, durationSec);
  
  // Confidence/clarity score
  const clarity = scoreClarity(fillerResults.count, wordCount, wpm);

  // Pacing assessment
  const pacing = assessPacing(wpm);

  return {
    wordCount,
    durationMs,
    durationSec: Math.round(durationSec * 10) / 10,
    wpm,
    fillerWords: fillerResults,
    completeness,
    clarity,
    pacing,
    transcript
  };
}

/**
 * Detect filler words in transcript
 * @param {string} text
 * @returns {object} { count: number, list: Array<{word: string, positions: number[]}> }
 */
function detectFillerWords(text) {
  const lower = text.toLowerCase();
  const results = [];
  let totalCount = 0;

  FILLER_WORDS.forEach(filler => {
    const regex = new RegExp('\\b' + filler.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
    const matches = lower.match(regex);
    if (matches) {
      totalCount += matches.length;
      results.push({ word: filler, count: matches.length });
    }
  });

  // Sort by frequency
  results.sort((a, b) => b.count - a.count);

  return { count: totalCount, details: results };
}

/**
 * Score answer completeness based on length
 * @param {number} wordCount
 * @param {number} durationSec
 * @returns {number} 0-100
 */
function scoreCompleteness(wordCount, durationSec) {
  if (wordCount === 0) return 0;
  
  // Ideal answer: 50-200 words depending on question type
  if (wordCount < 10) return 20;    // Too short
  if (wordCount < 30) return 40;    // Short
  if (wordCount < 50) return 60;    // Decent
  if (wordCount < 100) return 85;   // Good
  if (wordCount < 200) return 90;   // Great
  return 75; // Too verbose
}

/**
 * Score clarity based on filler words and pacing
 * @param {number} fillerCount
 * @param {number} wordCount
 * @param {number} wpm
 * @returns {number} 0-100
 */
function scoreClarity(fillerCount, wordCount, wpm) {
  if (wordCount === 0) return 0;

  // Penalty for filler words per 100 words
  const fillerRate = (fillerCount / wordCount) * 100;
  
  let score = 85; // Base score

  // Filler penalties
  if (fillerRate > 15) score -= 30;
  else if (fillerRate > 10) score -= 20;
  else if (fillerRate > 5) score -= 10;
  else if (fillerRate > 2) score -= 5;

  // Pacing penalties
  if (wpm < 80) score -= 15;   // Too slow
  else if (wpm < 120) score -= 5;  // Slightly slow
  else if (wpm > 200) score -= 10; // Too fast
  else if (wpm > 170) score -= 5;  // Slightly fast

  return Math.max(0, Math.min(100, score));
}

/**
 * Assess speaking pace
 * @param {number} wpm
 * @returns {object} { label: string, score: number, suggestion: string }
 */
function assessPacing(wpm) {
  if (wpm === 0) return { label: 'N/A', score: 0, suggestion: 'No speech detected.' };
  if (wpm < 80) return { label: 'Very Slow', score: 30, suggestion: 'Try to speak a bit faster to maintain engagement.' };
  if (wpm < 120) return { label: 'Slow', score: 60, suggestion: 'Your pace is slightly slow. Try to pick up the tempo.' };
  if (wpm < 160) return { label: 'Moderate', score: 90, suggestion: 'Great pacing! You\'re speaking at an ideal rate.' };
  if (wpm < 200) return { label: 'Fast', score: 70, suggestion: 'You\'re speaking quickly. Try to slow down a bit for clarity.' };
  return { label: 'Very Fast', score: 40, suggestion: 'You\'re speaking very fast. Take pauses and breathe between points.' };
}

/**
 * Get a human-readable speech analysis summary
 * @param {object} analysis - Result from analyzeSpeech
 * @returns {string}
 */
function getSpeechFeedback(analysis) {
  const parts = [];
  
  if (analysis.fillerWords.count > 0) {
    const topFillers = analysis.fillerWords.details.slice(0, 3)
      .map(f => `"${f.word}" (${f.count}x)`)
      .join(', ');
    parts.push(`Used ${analysis.fillerWords.count} filler word(s): ${topFillers}`);
  } else {
    parts.push('No filler words detected. Excellent!');
  }

  parts.push(`Speaking pace: ${analysis.wpm} WPM (${analysis.pacing.label.toLowerCase()})`);
  parts.push(`Answer length: ${analysis.wordCount} words in ${analysis.durationSec}s`);
  parts.push(`Clarity score: ${analysis.clarity}/100`);

  return parts.join('. ');
}

// Export for global use
window.analyzeSpeech = analyzeSpeech;
window.getSpeechFeedback = getSpeechFeedback;
