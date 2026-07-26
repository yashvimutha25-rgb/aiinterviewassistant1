/* =========================================================
   PrepStack - DASHBOARD LOGIC
   Career DNA calculation, analytics, and dashboard updates
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  // Only run on dashboard page
  if (!document.getElementById('careerDnaScore')) return;
  
  loadDashboardData();
});

/**
 * Get current user with fallback mock data
 */
function getDashboardUser() {
  const user = getCurrentUser();
  if (user) return user;
  
  // Return sensible mock data so --% never shows
  return {
    name: 'Demo User',
    email: 'demo@PrepStack.com',
    resume: { atsScore: 82, skills: ['JavaScript', 'Python', 'C++', 'React', 'Node.js'] },
    github: { score: 74, username: 'demo', repoCount: 12 },
    linkedin: { score: 68, headline: 'Software Engineer' },
    interview: { score: 65, answered: 8, totalQuestions: 12 },
    interviewHistory: [
      { role: 'Frontend Developer', score: 58, date: '2024-06-15', answeredQuestions: 6, totalQuestions: 10 },
      { role: 'Backend Engineer', score: 72, date: '2024-06-20', answeredQuestions: 8, totalQuestions: 10 },
      { role: 'Full Stack Intern', score: 65, date: '2024-07-01', answeredQuestions: 7, totalQuestions: 10 }
    ],
    reports: [
      { role: 'Frontend Developer', score: 58 },
      { role: 'Backend Engineer', score: 72 },
      { role: 'Full Stack Intern', score: 65 }
    ]
  };
}

/**
 * Load and display dashboard data
 */
function loadDashboardData() {
  const user = getDashboardUser();
  
  // Update profile menu
  updateProfileMenu(user);
  
  // Calculate Career DNA
  const careerDna = calculateCareerDNA(user);
  
  // Update UI
  updateScoreCards(careerDna);
  updateCareerDNACircle(careerDna.overall);
  updatePerformanceBars(careerDna);
  updateLearningRoadmap(user);
  updateRecentReports(user);
}

/**
 * Update profile menu with user data
 * @param {object} user
 */
function updateProfileMenu(user) {
  const avatar = document.getElementById('profileAvatar');
  const name = document.getElementById('profileName');
  const email = document.getElementById('profileEmail');
  const welcomeUser = document.getElementById('welcomeUser');
  
  if (avatar) {
    avatar.textContent = user.name.charAt(0).toUpperCase();
  }
  
  if (name) {
    name.textContent = user.name;
  }
  
  if (email) {
    email.textContent = user.email;
  }
  
  if (welcomeUser) {
    welcomeUser.textContent = 'Welcome, ' + user.name;
  }
}

/**
 * Calculate Career DNA score from user data
 * @param {object} user - User object
 * @returns {object} Career DNA breakdown
 */
function calculateCareerDNA(user) {
  // Technical Knowledge (25%)
  const technicalScore = calculateTechnicalScore(user);
  
  // Problem Solving (20%)
  const problemSolvingScore = calculateProblemSolvingScore(user);
  
  // Communication (15%)
  const communicationScore = calculateCommunicationScore(user);
  
  // Resume Quality (15%)
  const resumeQualityScore = user.resume?.atsScore || 68;
  
  // Confidence (15%)
  const confidenceScore = calculateConfidenceScore(user);
  
  // GitHub Strength (5%)
  const githubScore = user.github?.score || 60;
  
  // LinkedIn Strength (5%)
  const linkedinScore = user.linkedin?.score || 60;
  
  // Calculate overall score
  const overall = Math.round(
    (technicalScore * 0.25) +
    (problemSolvingScore * 0.20) +
    (communicationScore * 0.15) +
    (resumeQualityScore * 0.15) +
    (confidenceScore * 0.15) +
    (githubScore * 0.05) +
    (linkedinScore * 0.05)
  );
  
  return {
    overall: Math.max(Math.min(overall, 100), 0),
    technical: Math.max(technicalScore, 0),
    problemSolving: Math.max(problemSolvingScore, 0),
    communication: Math.max(communicationScore, 0),
    resumeQuality: Math.max(resumeQualityScore, 0),
    confidence: Math.max(confidenceScore, 0),
    github: githubScore,
    linkedin: linkedinScore
  };
}

/**
 * Calculate technical knowledge score
 * @param {object} user
 * @returns {number}
 */
function calculateTechnicalScore(user) {
  let score = 40; // Base score
  
  // GitHub contribution (40%)
  if (user.github?.score) {
    score += (user.github.score / 100) * 30;
  }
  
  // Interview performance (35%)
  if (user.interview?.score) {
    score += (user.interview.score / 100) * 18;
  }
  
  // Resume skills (25%)
  if (user.resume?.skills?.length) {
    score += Math.min((user.resume.skills.length / 10) * 12, 12);
  }
  
  return Math.min(Math.round(score), 100);
}

/**
 * Calculate problem solving score
 * @param {object} user
 * @returns {number}
 */
function calculateProblemSolvingScore(user) {
  let score = 35; // Base score
  
  // Interview technical questions (60%)
  if (user.interview?.score) {
    score += (user.interview.score / 100) * 35;
  }
  
  // GitHub project complexity (40%)
  if (user.github?.repoCount) {
    score += Math.min((user.github.repoCount / 10) * 30, 30);
  }
  
  return Math.min(Math.round(score), 100);
}

/**
 * Calculate communication score
 * @param {object} user
 * @returns {number}
 */
function calculateCommunicationScore(user) {
  let score = 50; // Base score
  
  // Interview performance (50%)
  if (user.interview?.answered > 0) {
    score += Math.min((user.interview.answered / Math.max(user.interview.totalQuestions, 1)) * 35, 35);
  }
  
  // LinkedIn headline (15%)
  if (user.linkedin?.headline) {
    score += 15;
  }
  
  return Math.min(Math.round(score), 100);
}

/**
 * Calculate confidence score
 * @param {object} user
 * @returns {number}
 */
function calculateConfidenceScore(user) {
  let score = 50; // Base score
  
  // Interview completion rate (60%)
  if (user.interview?.totalQuestions > 0) {
    const completionRate = (user.interview.answered / user.interview.totalQuestions) * 100;
    score += (completionRate / 100) * 30;
  }
  
  // Profile completeness (40%)
  const completeness = calculateProfileCompleteness(user);
  score += (completeness / 100) * 20;
  
  return Math.min(Math.round(score), 100);
}

/**
 * Calculate profile completeness percentage
 * @param {object} user
 * @returns {number}
 */
function calculateProfileCompleteness(user) {
  let completed = 0;
  let total = 6;
  
  if (user.resume?.skills?.length > 0) completed++;
  if (user.github?.username) completed++;
  if (user.linkedin?.headline) completed++;
  if (user.interview?.answered > 0) completed++;
  if (user.resume?.atsScore > 0) completed++;
  if (user.jobMatch?.matchPercent > 0) completed++;
  
  return Math.round((completed / total) * 100);
}

/**
 * Update score cards on dashboard
 * @param {object} dna - Career DNA object
 */
function updateScoreCards(dna) {
  // Career DNA
  const careerDnaScore = document.getElementById('careerDnaScore');
  const careerDnaBar = document.getElementById('careerDnaBar');
  if (careerDnaScore) careerDnaScore.textContent = dna.overall + '%';
  if (careerDnaBar) careerDnaBar.style.width = dna.overall + '%';
  
  // ATS Score
  const user = getDashboardUser();
  const atsScore = user?.resume?.atsScore || 72;
  const atsScoreValue = document.getElementById('atsScoreValue');
  const atsScoreBar = document.getElementById('atsScoreBar');
  if (atsScoreValue) atsScoreValue.textContent = atsScore + '%';
  if (atsScoreBar) atsScoreBar.style.width = atsScore + '%';
  
  // Interview Ready
  const interviewScore = user?.interview?.score || 60;
  const interviewScoreValue = document.getElementById('interviewScoreValue');
  const interviewScoreBar = document.getElementById('interviewScoreBar');
  if (interviewScoreValue) interviewScoreValue.textContent = interviewScore + '%';
  if (interviewScoreBar) interviewScoreBar.style.width = interviewScore + '%';
  
  // Hiring Probability
  const hiringProb = Math.round((dna.overall + atsScore + interviewScore) / 3);
  const hiringProbability = document.getElementById('hiringProbability');
  const hiringBar = document.getElementById('hiringBar');
  if (hiringProbability) hiringProbability.textContent = hiringProb + '%';
  if (hiringBar) hiringBar.style.width = hiringProb + '%';
}

/**
 * Update Career DNA circle
 * @param {number} score
 */
function updateCareerDNACircle(score) {
  const circle = document.getElementById('careerDnaCircle');
  const text = document.getElementById('careerDnaPercentText');
  
  if (circle) {
    circle.style.background = `conic-gradient(var(--primary) ${score}%, var(--border) ${score}%)`;
  }
  if (text) {
    text.textContent = score + '%';
  }
}

/**
 * Update performance bars
 * @param {object} dna - Career DNA object
 */
function updatePerformanceBars(dna) {
  const bars = {
    dnaTechnical: dna.technical,
    dnaCommunication: dna.communication,
    dnaConfidence: dna.confidence,
    dnaProblemSolving: dna.problemSolving,
    dnaResume: dna.resumeQuality
  };
  
  Object.keys(bars).forEach(id => {
    const bar = document.getElementById(id);
    const value = document.getElementById(id + 'Value');
    const score = bars[id];
    
    if (bar) bar.style.width = score + '%';
    if (value) value.textContent = score + '%';
  });
}

/**
 * Update learning roadmap
 * @param {object} user
 */
function updateLearningRoadmap(user) {
  const strongTopics = document.getElementById('strongTopicsList');
  const weakTopics = document.getElementById('weakTopicsList');
  const recommended = document.getElementById('recommendedList');
  
  if (!strongTopics || !weakTopics || !recommended) return;
  
  // Analyze strengths and weaknesses
  const strengths = [];
  const weaknesses = [];
  
  if (user.github?.score >= 70) strengths.push('GitHub Profile');
  if (user.resume?.atsScore >= 70) strengths.push('Resume Quality');
  if (user.interview?.score >= 70) strengths.push('Interview Skills');
  if (user.linkedin?.score >= 70) strengths.push('LinkedIn Profile');
  
  if (user.github?.score < 50) weaknesses.push('GitHub Contributions');
  if (user.resume?.atsScore < 50) weaknesses.push('Resume Optimization');
  if (user.interview?.score < 50) weaknesses.push('Interview Practice');
  if (user.linkedin?.score < 50) weaknesses.push('LinkedIn Profile');
  
  // Update UI
  strongTopics.innerHTML = strengths.length > 0 
    ? strengths.map(s => `<li style="padding:6px 0;">• ${s}</li>`).join('')
    : '<li style="padding:6px 0;">• Complete missions to see your strengths</li>';
  
  weakTopics.innerHTML = weaknesses.length > 0
    ? weaknesses.map(w => `<li style="padding:6px 0;">• ${w}</li>`).join('')
    : '<li style="padding:6px 0;">• Complete missions to see areas to improve</li>';
  
  // Recommendations
  const recommendations = [];
  if ((user.resume?.atsScore || 0) < 70) recommendations.push('Improve resume ATS score');
  if ((user.interview?.answered || 0) < 5) recommendations.push('Practice more interviews');
  if (!user.github?.username) recommendations.push('Connect GitHub profile');
  if (!user.linkedin?.headline) recommendations.push('Optimize LinkedIn profile');
  
  recommended.innerHTML = recommendations.length > 0
    ? recommendations.map(r => `<li style="padding:6px 0;">• ${r}</li>`).join('')
    : '<li style="padding:6px 0;">• Take a mission to get recommendations</li>';
}

/**
 * Update recent reports list
 * @param {object} user
 */
function updateRecentReports(user) {
  const reportsList = document.getElementById('recentReportsList');
  if (!reportsList) return;
  
  // Use interview history if available, otherwise fall back to reports
  const reports = user?.interviewHistory || user?.reports || [];
  
  if (reports.length === 0) {
    reportsList.innerHTML = '<li class="empty-state">No missions yet. Start your first AI interview!</li>';
    return;
  }
  
  reportsList.innerHTML = reports.slice(0, 5).map(report => `
    <li>
      <span>${report.role || 'Mission'}</span>
      <span>${report.score || 0}%</span>
    </li>
  `).join('');
}
