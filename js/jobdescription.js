/* =========================================================
   PrepStack - JOB MATCH ANALYZER
   Job description matching and skill gap analysis
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  const matchBtn = document.getElementById('matchJobBtn');
  
  if (!matchBtn) return;
  
  matchBtn.addEventListener('click', analyzeJobMatch);
});

/**
 * Analyze job description match
 */
function analyzeJobMatch() {
  const jobDescInput = document.getElementById('jobDescriptionInput');
  const jobDescription = jobDescInput.value.trim();
  
  if (!jobDescription) {
    showToast('Please paste a job description.', 'warning');
    return;
  }
  
  showToast('Analyzing job match...', 'info');
  
  // Get user's resume data
  const user = getCurrentUser();
  if (!user) {
    showToast('Please login to analyze job match.', 'error');
    return;
  }
  
  const resumeSkills = user.resume?.skills || [];
  
  // Extract skills from job description
  const jobSkills = extractSkillsFromJobDescription(jobDescription);
  
  // Calculate match
  const matchResult = calculateJobMatch(resumeSkills, jobSkills, jobDescription);
  
  // Display results
  displayJobMatchResults(matchResult);
  
  // Save to user data
  saveJobMatchData(matchResult);
  
  showToast('Job match analysis complete!', 'success');
}

/**
 * Extract skills from job description
 * @param {string} jobDescription
 * @returns {array}
 */
function extractSkillsFromJobDescription(jobDescription) {
  const skillKeywords = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'React', 'Angular', 'Vue',
    'Node.js', 'Express', 'MongoDB', 'MySQL', 'PostgreSQL', 'AWS', 'Azure',
    'Docker', 'Kubernetes', 'Git', 'HTML', 'CSS', 'TypeScript', 'PHP',
    'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin', 'Flutter', 'React Native',
    'Machine Learning', 'AI', 'Data Science', 'Blockchain', 'IoT',
    'Communication', 'Leadership', 'Teamwork', 'Problem Solving',
    'Agile', 'Scrum', 'REST API', 'GraphQL', 'Microservices'
  ];
  
  const lowerDesc = jobDescription.toLowerCase();
  return skillKeywords.filter(skill => 
    lowerDesc.includes(skill.toLowerCase())
  );
}

/**
 * Calculate job match percentage
 * @param {array} resumeSkills
 * @param {array} jobSkills
 * @param {string} jobDescription
 * @returns {object}
 */
function calculateJobMatch(resumeSkills, jobSkills, jobDescription) {
  const matchedSkills = [];
  const missingSkills = [];
  
  // Find matched and missing skills
  jobSkills.forEach(skill => {
    if (resumeSkills.some(rs => rs.toLowerCase() === skill.toLowerCase())) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  });
  
  // Calculate match percentage
  let matchPercent = 0;
  if (jobSkills.length > 0) {
    matchPercent = Math.round((matchedSkills.length / jobSkills.length) * 100);
  }
  
  // Generate suggestions
  const suggestions = [];
  if (missingSkills.length > 0) {
    suggestions.push(`Learn these skills: ${missingSkills.slice(0, 5).join(', ')}`);
  }
  if (matchPercent < 50) {
    suggestions.push('Consider gaining more experience in the required technologies');
  }
  if (matchPercent >= 80) {
    suggestions.push('Great match! You meet most of the requirements');
  }
  
  return {
    matchPercent,
    matchedSkills,
    missingSkills,
    suggestions
  };
}

/**
 * Display job match results
 * @param {object} result
 */
function displayJobMatchResults(result) {
  const circle = document.getElementById('jobMatchCircle');
  const text = document.getElementById('jobMatchText');
  const missingSkillsEl = document.getElementById('jobMissingSkills');
  const suggestionsEl = document.getElementById('jobSuggestions');
  
  if (circle) {
    circle.style.background = `conic-gradient(var(--primary) ${result.matchPercent}%, var(--border) ${result.matchPercent}%)`;
  }
  
  if (text) {
    text.textContent = result.matchPercent + '%';
  }
  
  if (missingSkillsEl) {
    missingSkillsEl.textContent = result.missingSkills.length > 0
      ? result.missingSkills.slice(0, 5).join(', ')
      : 'Great! You have all the required skills.';
  }
  
  if (suggestionsEl) {
    suggestionsEl.textContent = result.suggestions.length > 0
      ? result.suggestions.join('. ') + '.'
      : 'Keep improving your skills!';
  }
}

/**
 * Save job match data to user profile
 * @param {object} result
 */
function saveJobMatchData(result) {
  const user = getCurrentUser();
  if (!user) return;
  
  user.jobMatch = {
    matchPercent: result.matchPercent,
    matchedSkills: result.matchedSkills,
    missingSkills: result.missingSkills
  };
  
  // Generate custom interview questions based on job match
  const customQuestions = generateTailoredQuestions(
    result.matchedSkills,
    result.missingSkills,
    result.requirements || []
  );
  
  // Save questions to localStorage for interview page
  localStorage.setItem('customInterviewQuestions', JSON.stringify(customQuestions));
  
  saveUserData(user);
}
