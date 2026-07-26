/* =========================================================
   PrepStack - LINKEDIN OPTIMIZER
   LinkedIn profile analysis and scoring
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  const analyzeBtn = document.getElementById('analyzeLinkedinBtn');
  
  if (!analyzeBtn) return;
  
  analyzeBtn.addEventListener('click', analyzeLinkedIn);
});

/**
 * Analyze LinkedIn profile
 */
function analyzeLinkedIn() {
  const headline = document.getElementById('linkedinHeadline').value.trim();
  const skillsInput = document.getElementById('linkedinSkills').value.trim();
  const experience = document.getElementById('linkedinExperience').value.trim();
  
  if (!headline && !skillsInput) {
    showToast('Please enter at least your headline or skills.', 'warning');
    return;
  }
  
  showToast('Analyzing LinkedIn profile...', 'info');
  
  // Parse skills
  const skills = skillsInput
    .split(',')
    .map(skill => skill.trim())
    .filter(skill => skill.length > 0);
  
  // Analyze profile
  const analysis = analyzeLinkedInProfile(headline, skills, experience);
  
  // Display results
  displayLinkedInResults(analysis);
  
  // Save to user data
  saveLinkedInData(headline, skills, experience, analysis);
  
  showToast('LinkedIn profile analyzed successfully!', 'success');
}

/**
 * Analyze LinkedIn profile data
 * @param {string} headline
 * @param {array} skills
 * @param {string} experience
 * @returns {object} Analysis results
 */
function analyzeLinkedInProfile(headline, skills, experience) {
  let score = 0;
  const suggestions = [];
  
  // Headline (30 points)
  if (headline) {
    score += 15;
    if (headline.length >= 50) {
      score += 15;
    } else {
      suggestions.push('Make your headline more descriptive (at least 50 characters)');
    }
  } else {
    suggestions.push('Add a professional headline');
  }
  
  // Skills (40 points)
  if (skills.length > 0) {
    score += Math.min((skills.length / 10) * 40, 40);
    
    if (skills.length < 5) {
      suggestions.push('Add more skills to your profile (aim for at least 10)');
    }
  } else {
    suggestions.push('Add relevant skills to your profile');
  }
  
  // Experience (30 points)
  if (experience) {
    score += 20;
    if (experience.length >= 100) {
      score += 10;
    } else {
      suggestions.push('Add more details to your experience section');
    }
  } else {
    suggestions.push('Add your work experience');
  }
  
  score = Math.min(Math.round(score), 100);
  
  return {
    score,
    suggestions
  };
}

/**
 * Display LinkedIn analysis results
 * @param {object} analysis
 */
function displayLinkedInResults(analysis) {
  const scoreCircle = document.getElementById('linkedinScoreCircle');
  const scoreText = document.getElementById('linkedinScoreText');
  const suggestionsEl = document.getElementById('linkedinSuggestions');
  
  if (scoreCircle) {
    scoreCircle.style.background = `conic-gradient(var(--primary) ${analysis.score}%, var(--border) ${analysis.score}%)`;
  }
  
  if (scoreText) {
    scoreText.textContent = analysis.score + '%';
  }
  
  if (suggestionsEl) {
    suggestionsEl.textContent = analysis.suggestions.length > 0
      ? analysis.suggestions.join('. ') + '.'
      : 'Great LinkedIn profile! Keep it up.';
  }
}

/**
 * Save LinkedIn data to user profile
 * @param {string} headline
 * @param {array} skills
 * @param {string} experience
 * @param {object} analysis
 */
function saveLinkedInData(headline, skills, experience, analysis) {
  const user = getCurrentUser();
  if (!user) return;
  
  user.linkedin = {
    headline,
    skills,
    experience,
    score: analysis.score,
    feedback: analysis.suggestions
  };
  
  saveUserData(user);
}
