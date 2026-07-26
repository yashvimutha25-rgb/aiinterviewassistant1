/* =========================================================
   PrepStack - CAREER REPORT
   Report display and Recruiter Control Room
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  const downloadBtn = document.getElementById('downloadReportBtn');
  
  if (downloadBtn) {
    downloadBtn.addEventListener('click', downloadCareerReportPDF);
  }
  
  // Load report data
  loadReportData();
});

/**
 * Load and display report data
 */
function loadReportData() {
  const user = getCurrentUser();
  if (!user) return;
  
  // Calculate scores
  const careerDna = calculateCareerDNA(user);
  const atsScore = user.resume?.atsScore || 0;
  const resumeMatch = user.jobMatch?.matchPercent || 0;
  const interviewScore = user.interview?.score || 0;
  
  // Update score cards
  document.getElementById('reportOverallScore').textContent = careerDna.overall + '%';
  document.getElementById('reportAtsScore').textContent = atsScore + '%';
  document.getElementById('reportResumeMatch').textContent = resumeMatch + '%';
  document.getElementById('reportInterviewScore').textContent = interviewScore + '%';
  
  // Update bar chart
  updateBarChart(careerDna);
  
  // Update strengths and weaknesses
  updateStrengthsWeaknesses(user);
  
  // Update suggested topics
  updateSuggestedTopics(user);
  
  // Update recruiter control room
  updateRecruiterControlRoom(user, careerDna, atsScore, interviewScore);
}

/**
 * Update bar chart
 * @param {object} dna
 */
function updateBarChart(dna) {
  const bars = {
    barTechnical: dna.technical,
    barCommunication: dna.communication,
    barConfidence: dna.confidence,
    barProblemSolving: dna.problemSolving
  };
  
  Object.keys(bars).forEach(id => {
    const bar = document.getElementById(id);
    const value = document.getElementById(id + 'Value');
    const score = bars[id];
    
    if (bar) {
      setTimeout(() => {
        bar.style.width = score + '%';
      }, 100);
    }
    if (value) {
      value.textContent = score + '%';
    }
  });
}

/**
 * Update strengths and weaknesses
 * @param {object} user
 */
function updateStrengthsWeaknesses(user) {
  const strengthsList = document.getElementById('strengthsList');
  const weaknessesList = document.getElementById('weaknessesList');
  
  if (!strengthsList || !weaknessesList) return;
  
  const strengths = [];
  const weaknesses = [];
  
  // Analyze strengths
  if (user.github?.score >= 70) strengths.push('Strong GitHub profile with active contributions');
  if (user.resume?.atsScore >= 70) strengths.push('Well-optimized resume with good ATS score');
  if (user.interview?.score >= 70) strengths.push('Good interview performance and communication');
  if (user.linkedin?.score >= 70) strengths.push('Complete and professional LinkedIn profile');
  if (user.resume?.skills?.length >= 8) strengths.push('Diverse technical skill set');
  
  // Analyze weaknesses
  if (user.github?.score < 50) weaknesses.push('GitHub profile needs more activity and projects');
  if (user.resume?.atsScore < 50) weaknesses.push('Resume needs optimization for ATS systems');
  if (user.interview?.score < 50) weaknesses.push('Interview skills need improvement');
  if (user.linkedin?.score < 50) weaknesses.push('LinkedIn profile is incomplete');
  if (!user.resume?.skills || user.resume.skills.length < 5) weaknesses.push('Add more technical skills to your resume');
  
  // Update UI
  strengthsList.innerHTML = strengths.length > 0
    ? strengths.map(s => `<li>${s}</li>`).join('')
    : '<li>Complete missions to see your strengths.</li>';
  
  weaknessesList.innerHTML = weaknesses.length > 0
    ? weaknesses.map(w => `<li>${w}</li>`).join('')
    : '<li>Complete missions to see areas to improve.</li>';
}

/**
 * Update suggested topics
 * @param {object} user
 */
function updateSuggestedTopics(user) {
  const suggestedList = document.getElementById('suggestedTopicsList');
  if (!suggestedList) return;
  
  const suggestions = [];
  
  if (user.resume?.atsScore < 70) suggestions.push('Improve resume ATS score by adding more keywords');
  if (user.interview?.answered < 5) suggestions.push('Practice more interviews to improve confidence');
  if (!user.github?.username) suggestions.push('Connect your GitHub profile to showcase projects');
  if (!user.linkedin?.headline) suggestions.push('Optimize your LinkedIn profile with a professional headline');
  if (user.jobMatch?.matchPercent < 60) suggestions.push('Learn missing skills from job descriptions');
  
  suggestedList.innerHTML = suggestions.length > 0
    ? suggestions.map(s => `<li>${s}</li>`).join('')
    : '<li>Complete a mission to get personalized suggestions.</li>';
}

/**
 * Update Recruiter Control Room
 * @param {object} user
 * @param {object} careerDna
 * @param {number} atsScore
 * @param {number} interviewScore
 */
function updateRecruiterControlRoom(user, careerDna, atsScore, interviewScore) {
  // Calculate recruiter metrics
  const hiringProb = Math.round((careerDna.overall + atsScore + interviewScore) / 3);
  const resumeQuality = atsScore;
  const interviewFit = Math.round((careerDna.communication + careerDna.confidence) / 2);
  const technicalFit = careerDna.technical;
  
  // Update UI
  document.getElementById('recruiterHiringProb').textContent = hiringProb + '%';
  document.getElementById('recruiterResumeQuality').textContent = resumeQuality + '%';
  document.getElementById('recruiterInterviewFit').textContent = interviewFit + '%';
  document.getElementById('recruiterTechnicalFit').textContent = technicalFit + '%';
  
  // Generate insights
  const insights = generateRecruiterInsights(user, hiringProb, resumeQuality, interviewFit, technicalFit);
  document.getElementById('recruiterInsights').innerHTML = insights;
}

/**
 * Generate recruiter insights
 * @param {object} user
 * @param {number} hiringProb
 * @param {number} resumeQuality
 * @param {number} interviewFit
 * @param {number} technicalFit
 * @returns {string}
 */
function generateRecruiterInsights(user, hiringProb, resumeQuality, interviewFit, technicalFit) {
  const insights = [];
  
  // Overall assessment
  if (hiringProb >= 75) {
    insights.push('<strong>Strong Candidate:</strong> You have a well-rounded profile that meets most recruiter expectations.');
  } else if (hiringProb >= 50) {
    insights.push('<strong>Promising Candidate:</strong> You have potential but need to strengthen a few areas.');
  } else {
    insights.push('<strong>Growing Candidate:</strong> Focus on building your profile to meet recruiter standards.');
  }
  
  // Resume insights
  if (resumeQuality >= 80) {
    insights.push('<strong>Resume:</strong> Your resume is well-optimized and will pass ATS systems effectively.');
  } else if (resumeQuality >= 50) {
    insights.push('<strong>Resume:</strong> Your resume needs improvement. Add more keywords and quantifiable achievements.');
  } else {
    insights.push('<strong>Resume:</strong> Your resume requires significant optimization. Focus on ATS-friendly formatting.');
  }
  
  // Interview insights
  if (interviewFit >= 75) {
    insights.push('<strong>Interview Performance:</strong> You demonstrate strong communication and confidence.');
  } else if (interviewFit >= 50) {
    insights.push('<strong>Interview Performance:</strong> Practice more to improve your communication clarity and confidence.');
  } else {
    insights.push('<strong>Interview Performance:</strong> Focus on improving your interview skills through practice.');
  }
  
  // Technical insights
  if (technicalFit >= 75) {
    insights.push('<strong>Technical Skills:</strong> You have strong technical capabilities that match industry standards.');
  } else if (technicalFit >= 50) {
    insights.push('<strong>Technical Skills:</strong> Build more projects and deepen your technical expertise.');
  } else {
    insights.push('<strong>Technical Skills:</strong> Focus on learning in-demand technologies and building a strong portfolio.');
  }
  
  // Recommendations
  insights.push('<br><strong>Recommended Next Steps:</strong>');
  if (user.resume?.atsScore < 70) insights.push('1. Optimize your resume for ATS systems');
  if (user.interview?.answered < 5) insights.push('2. Complete more interview missions');
  if (!user.github?.username) insights.push('3. Build and showcase projects on GitHub');
  if (!user.linkedin?.headline) insights.push('4. Complete your LinkedIn profile');
  
  return insights.join('<br>');
}

/**
 * Download career report as PDF
 */
function downloadCareerReportPDF() {
  const user = getCurrentUser();
  if (!user) {
    showToast('Please login to download report.', 'error');
    return;
  }
  
  const careerDna = calculateCareerDNA(user);
  const atsScore = user.resume?.atsScore || 0;
  const resumeMatch = user.jobMatch?.matchPercent || 0;
  const interviewScore = user.interview?.score || 0;
  
  // Build report object
  const report = {
    overallScore: careerDna.overall,
    grade: getLetterGrade(careerDna.overall),
    role: 'Career Report',
    difficulty: 'N/A',
    totalQuestions: 0,
    answeredQuestions: 0,
    summary: 'Comprehensive career analysis based on your profile, resume, interviews, and skill assessments.',
    categories: {
      technical: { score: careerDna.technical },
      communication: { score: careerDna.communication },
      confidence: { score: careerDna.confidence },
      problemSolving: { score: careerDna.problemSolving }
    },
    strengths: [],
    improvements: [],
    recommendations: []
  };
  
  // Generate strengths
  if (careerDna.technical >= 70) report.strengths.push('Strong technical knowledge base');
  if (careerDna.communication >= 70) report.strengths.push('Effective communication skills');
  if (careerDna.confidence >= 70) report.strengths.push('Confident interview presence');
  if (atsScore >= 70) report.strengths.push('Well-optimized resume for ATS systems');
  if (interviewScore >= 70) report.strengths.push('Solid interview performance');
  
  if (report.strengths.length === 0) {
    report.strengths.push('Profile is being built - complete more missions to see strengths');
  }
  
  // Generate improvements
  if (careerDna.technical < 60) report.improvements.push('Strengthen technical knowledge through projects and learning');
  if (careerDna.communication < 60) report.improvements.push('Practice communication skills through mock interviews');
  if (careerDna.confidence < 60) report.improvements.push('Build confidence through more interview practice');
  if (atsScore < 60) report.improvements.push('Optimize resume with more keywords and quantifiable achievements');
  if (interviewScore < 60) report.improvements.push('Complete more interview missions to improve performance');
  
  if (report.improvements.length === 0) {
    report.improvements.push('Continue maintaining your strong performance across all areas');
  }
  
  // Generate recommendations
  if (user.resume?.atsScore < 70) report.recommendations.push('Optimize your resume for ATS systems');
  if (user.interview?.answered < 5) report.recommendations.push('Complete more interview missions');
  if (!user.github?.username) report.recommendations.push('Build and showcase projects on GitHub');
  if (!user.linkedin?.headline) report.recommendations.push('Complete your LinkedIn profile');
  if (user.jobMatch?.matchPercent < 60) report.recommendations.push('Learn missing skills from job descriptions');
  
  if (report.recommendations.length === 0) {
    report.recommendations.push('Continue building your profile and take on more challenging missions');
  }
  
  // Build empty transcript for career report
  const transcript = [];
  
  // Download PDF
  downloadPDF(report, transcript);
  showToast('Career report PDF downloaded successfully!', 'success');
}

/**
 * Download report as text file
 */
function downloadReport() {
  const user = getCurrentUser();
  if (!user) {
    showToast('Please login to download report.', 'error');
    return;
  }
  
  const careerDna = calculateCareerDNA(user);
  const atsScore = user.resume?.atsScore || 0;
  const resumeMatch = user.jobMatch?.matchPercent || 0;
  const interviewScore = user.interview?.score || 0;
  
  const reportContent = `
PrepStack - CAREER REPORT
Generated: ${new Date().toLocaleDateString()}
================================

CANDIDATE: ${user.name}
EMAIL: ${user.email}

OVERALL SCORES
--------------
Career DNA: ${careerDna.overall}%
ATS Score: ${atsScore}%
Resume Match: ${resumeMatch}%
Interview Score: ${interviewScore}%

CAREER DNA BREAKDOWN
-------------------
Technical: ${careerDna.technical}%
Communication: ${careerDna.communication}%
Confidence: ${careerDna.confidence}%
Problem Solving: ${careerDna.problemSolving}%
Resume Quality: ${careerDna.resumeQuality}%

RECRUITER INSIGHTS
-----------------
Hiring Probability: ${Math.round((careerDna.overall + atsScore + interviewScore) / 3)}%
Resume Quality: ${atsScore}%
Interview Fit: ${Math.round((careerDna.communication + careerDna.confidence) / 2)}%
Technical Fit: ${careerDna.technical}%

Generated by PrepStack - Your AI Career Operating System
  `.trim();
  
  const blob = new Blob([reportContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `PrepStack-report-${Date.now()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast('Report downloaded successfully!', 'success');
}
