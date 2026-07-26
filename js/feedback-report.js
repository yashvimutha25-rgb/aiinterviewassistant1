/* =========================================================
   PrepStack - FEEDBACK REPORT
   Generates scorecards, radar charts, and detailed feedback
   ========================================================= */

/**
 * Generate a complete feedback report for an interview session
 * @param {object} sessionData - Interview session data
 * @returns {object} Report object
 */
function generateReport(sessionData) {
  const { questions, answers, role, difficulty, speechAnalyses } = sessionData;

  // Calculate per-category scores
  const categories = {
    communication: calculateCommunicationScore(answers, speechAnalyses),
    technical: calculateTechnicalScore(questions, answers, role),
    confidence: calculateConfidenceScore(speechAnalyses),
    structure: calculateStructureScore(answers)
  };

  // Overall score (weighted average)
  const weights = { communication: 0.25, technical: 0.35, confidence: 0.2, structure: 0.2 };
  const overallScore = Math.round(
    Object.keys(categories).reduce((sum, key) => 
      sum + (categories[key].score * weights[key]), 0
    )
  );

  // Generate strengths and areas for improvement
  const feedback = generateQualitativeFeedback(categories, overallScore);

  // Letter grade
  const grade = getLetterGrade(overallScore);

  return {
    id: generateId(),
    timestamp: new Date().toISOString(),
    role: role || 'General',
    difficulty: difficulty || 'intermediate',
    totalQuestions: questions.length,
    answeredQuestions: answers.length,
    overallScore,
    grade,
    categories,
    strengths: feedback.strengths,
    improvements: feedback.improvements,
    summary: feedback.summary,
    questionDetails: generateQuestionDetails(questions, answers, speechAnalyses),
    recommendations: generateRecommendations(feedback.improvements, role)
  };
}

/**
 * Calculate communication score
 */
function calculateCommunicationScore(answers, speechAnalyses) {
  let totalClarity = 0;
  let totalPacing = 0;
  let count = 0;

  speechAnalyses.forEach(analysis => {
    totalClarity += analysis.clarity || 70;
    totalPacing += analysis.pacing?.score || 70;
    count++;
  });

  const avgClarity = count > 0 ? totalClarity / count : 70;
  const avgPacing = count > 0 ? totalPacing / count : 70;
  const score = Math.round((avgClarity * 0.6) + (avgPacing * 0.4));

  return {
    score,
    clarity: Math.round(avgClarity),
    pacing: Math.round(avgPacing),
    detail: getCommunicationDetail(score)
  };
}

/**
 * Calculate technical accuracy score
 */
function calculateTechnicalScore(questions, answers, role) {
  if (!answers || answers.length === 0) return { score: 0, detail: 'No answers provided' };

  // Estimate technical score based on answer length and complexity
  const avgLength = answers.reduce((sum, a) => sum + (a.length || 0), 0) / answers.length;
  const hasTechnicalQuestions = questions.some(q => 
    ['technical', 'system-design', 'coding'].includes(q.type)
  );
  
  let score = 65; // Base score
  if (avgLength > 100) score += 10;
  if (avgLength > 200) score += 5;
  if (hasTechnicalQuestions) {
    // Technical questions answered with substance
    const techAnswers = answers.filter((a, i) => 
      ['technical', 'system-design'].includes(questions[i]?.type)
    );
    if (techAnswers.length > 0) score += 5;
  }

  return {
    score: Math.min(100, score),
    avgAnswerLength: Math.round(avgLength),
    technicalQuestionsAnswered: hasTechnicalQuestions,
    detail: getTechnicalDetail(Math.min(100, score))
  };
}

/**
 * Calculate confidence score from speech analysis
 */
function calculateConfidenceScore(speechAnalyses) {
  if (!speechAnalyses || speechAnalyses.length === 0) {
    return { score: 70, detail: 'No speech data available' };
  }

  const avgScore = speechAnalyses.reduce((sum, a) => sum + (a.clarity || 70), 0) / speechAnalyses.length;
  const fillerPenalty = speechAnalyses.reduce((sum, a) => sum + (a.fillerWords?.count || 0), 0);

  let score = avgScore;
  if (fillerPenalty > 5) score -= 5;
  if (fillerPenalty > 10) score -= 10;

  return {
    score: Math.round(Math.max(0, Math.min(100, score))),
    totalFillers: fillerPenalty,
    detail: getConfidenceDetail(Math.round(score))
  };
}

/**
 * Calculate structure score (STAR method usage, organization)
 */
function calculateStructureScore(answers) {
  if (!answers || answers.length === 0) return { score: 0, detail: 'No answers to evaluate' };

  let starCount = 0;
  let totalChecked = 0;

  answers.forEach(answer => {
    const lower = answer.toLowerCase();
    // Check for STAR method indicators
    if (/situation|context|background/i.test(lower)) starCount++;
    if (/task|challenge|goal/i.test(lower)) starCount++;
    if (/action|approach|implemented|created/i.test(lower)) starCount++;
    if (/result|outcome|impact|learned/i.test(lower)) starCount++;
    totalChecked++;
  });

  const structureScore = totalChecked > 0 
    ? Math.round((starCount / (totalChecked * 4)) * 100)
    : 50;

  return {
    score: Math.min(100, structureScore),
    starMethodUsage: Math.round((starCount / Math.max(totalChecked * 4, 1)) * 100),
    detail: getStructureDetail(structureScore)
  };
}

/**
 * Generate qualitative strengths and improvements
 */
function generateQualitativeFeedback(categories, overallScore) {
  const strengths = [];
  const improvements = [];

  // Analyze categories
  const sorted = Object.entries(categories).sort((a, b) => b[1].score - a[1].score);
  
  sorted.forEach(([key, val]) => {
    if (val.score >= 75) {
      strengths.push(getStrengthText(key, val.score));
    } else if (val.score < 60) {
      improvements.push(getImprovementText(key, val.score));
    }
  });

  // Add general feedback
  if (strengths.length === 0) strengths.push('Provide more detailed answers with specific examples');
  if (improvements.length === 0) improvements.push('Continue practicing to maintain your strong performance');

  const summary = getOverallSummary(overallScore);

  return {
    strengths: strengths.slice(0, 3),
    improvements: improvements.slice(0, 3),
    summary
  };
}

/**
 * Generate per-question details
 */
function generateQuestionDetails(questions, answers, speechAnalyses) {
  return questions.map((q, i) => ({
    questionNumber: i + 1,
    question: q.question,
    type: q.type || 'general',
    difficulty: q.difficulty || 'intermediate',
    answer: answers[i] || '',
    answerLength: (answers[i] || '').length,
    speechAnalysis: speechAnalyses[i] || null,
    score: estimateQuestionScore(q, answers[i], speechAnalyses[i])
  }));
}

/**
 * Estimate score for individual question
 */
function estimateQuestionScore(question, answer, speechAnalysis) {
  if (!answer || answer.trim().length === 0) return 0;

  let score = 70; // Base
  if (answer.length > 150) score += 10;
  else if (answer.length < 50) score -= 10;

  if (speechAnalysis) {
    score = (score + (speechAnalysis.clarity || 70)) / 2;
  }

  return Math.round(Math.max(0, Math.min(100, score)));
}

/**
 * Generate recommendations
 */
function generateRecommendations(improvements, role) {
  const recs = [];

  improvements.forEach(imp => {
    if (imp.includes('structure') || imp.includes('STAR')) {
      recs.push('Practice using the STAR method: Situation, Task, Action, Result');
    }
    if (imp.includes('detail') || imp.includes('technical')) {
      recs.push(`Study key ${role || 'industry'} concepts and practice explaining them clearly`);
    }
    if (imp.includes('confidence') || imp.includes('filler')) {
      recs.push('Record yourself answering questions and review for filler word usage');
    }
    if (imp.includes('pace') || imp.includes('clarity')) {
      recs.push('Practice speaking at a moderate pace with clear articulation');
    }
  });

  if (recs.length === 0) {
    recs.push('Continue with mock interviews to maintain your skills');
    recs.push('Try increasing difficulty level for more challenging questions');
  }

  return recs;
}

// ===================== HELPER FUNCTIONS =====================

function getLetterGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

function getCommunicationDetail(score) {
  if (score >= 80) return 'Excellent communication skills. Clear, well-paced responses.';
  if (score >= 60) return 'Good communication with room for improvement in pacing or clarity.';
  return 'Focus on speaking clearly and at a moderate pace.';
}

function getTechnicalDetail(score) {
  if (score >= 80) return 'Strong technical knowledge demonstrated with detailed explanations.';
  if (score >= 60) return 'Adequate technical knowledge. Consider deepening your understanding.';
  return 'Review fundamental concepts and practice technical explanations.';
}

function getConfidenceDetail(score) {
  if (score >= 80) return 'Confident delivery with minimal filler words.';
  if (score >= 60) return 'Moderate confidence. Try reducing filler words like "um" and "like".';
  return 'Work on building confidence and reducing filler word usage.';
}

function getStructureDetail(score) {
  if (score >= 80) return 'Well-structured answers with clear STAR method usage.';
  if (score >= 60) return 'Some structure present. Try using the STAR method more consistently.';
  return 'Focus on structuring your answers with specific examples and outcomes.';
}

function getStrengthText(category, score) {
  const texts = {
    communication: 'Clear and effective communication style',
    technical: 'Strong technical knowledge and problem-solving ability',
    confidence: 'Confident delivery with good presence',
    structure: 'Well-organized responses with clear structure'
  };
  return texts[category] || 'Strong performance in this area';
}

function getImprovementText(category, score) {
  const texts = {
    communication: 'Improve clarity and reduce filler words in responses',
    technical: 'Deepen technical knowledge and provide more detailed explanations',
    confidence: 'Build confidence through more practice and preparation',
    structure: 'Use the STAR method more consistently for behavioral questions'
  };
  return texts[category] || 'Continue practicing to improve this area';
}

function getOverallSummary(score) {
  if (score >= 90) return 'Outstanding performance! You demonstrated strong mastery across all areas.';
  if (score >= 80) return 'Great job! You showed solid competence with minor areas for improvement.';
  if (score >= 70) return 'Good effort! Focus on the improvement areas to level up your performance.';
  if (score >= 60) return 'Decent start. Consistent practice will help you improve significantly.';
  return 'Keep practicing! Focus on fundamentals and build up from there.';
}

// Export for global use
window.generateReport = generateReport;
window.getLetterGrade = getLetterGrade;
