/* =========================================================
   PrepStack - GITHUB SCANNER
   GitHub profile analysis and scoring
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  const analyzeBtn = document.getElementById('analyzeGithubBtn');
  const usernameInput = document.getElementById('githubUsername');
  
  if (!analyzeBtn || !usernameInput) return;
  
  analyzeBtn.addEventListener('click', analyzeGitHub);
  
  // Allow Enter key to trigger analysis
  usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      analyzeGitHub();
    }
  });
});

/**
 * Analyze GitHub profile
 */
async function analyzeGitHub() {
  const usernameInput = document.getElementById('githubUsername');
  const username = usernameInput.value.trim();
  
  if (!username) {
    showToast('Please enter a GitHub username.', 'warning');
    return;
  }
  
  showToast('Scanning GitHub profile...', 'info');
  
  try {
    // Fetch user data
    const userResponse = await fetch(`https://api.github.com/users/${username}`);
    
    if (!userResponse.ok) {
      throw new Error('User not found');
    }
    
    const userData = await userResponse.json();
    
    // Fetch repositories
    const reposResponse = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=100`);
    const reposData = await reposResponse.json();
    
    // Analyze profile
    const analysis = analyzeGitHubProfile(userData, reposData);
    
    // Display results
    displayGitHubResults(userData, analysis);
    
    // Save to user data
    saveGitHubData(username, analysis);
    
    showToast('GitHub profile scanned successfully!', 'success');
    
  } catch (error) {
    console.error('GitHub analysis error:', error);
    showToast('Error: ' + error.message, 'error');
  }
}

/**
 * Analyze GitHub profile data
 * @param {object} user - GitHub user data
 * @param {array} repos - GitHub repositories
 * @returns {object} Analysis results
 */
function analyzeGitHubProfile(user, repos) {
  // Calculate score
  let score = 0;
  const feedback = [];
  
  // Profile completeness (30 points)
  if (user.bio) score += 10;
  if (user.location) score += 5;
  if (user.blog || user.twitter_username) score += 5;
  if (user.hireable) score += 10;
  
  if (score < 20) {
    feedback.push('Complete your GitHub profile (bio, location, blog)');
  }
  
  // Repository activity (40 points)
  const repoCount = repos.length;
  score += Math.min((repoCount / 20) * 20, 20);
  
  if (repoCount < 5) {
    feedback.push('Add more repositories to showcase your work');
  }
  
  // Stars and forks (30 points)
  const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
  const totalForks = repos.reduce((sum, repo) => sum + (repo.forks_count || 0), 0);
  
  score += Math.min((totalStars / 50) * 15, 15);
  score += Math.min((totalForks / 30) * 15, 15);
  
  if (totalStars === 0) {
    feedback.push('Try to get stars on your repositories by contributing to open source');
  }
  
  // Language diversity (bonus)
  const languages = [...new Set(repos.map(repo => repo.language).filter(Boolean))];
  if (languages.length >= 3) {
    score += 10;
    feedback.push('Great! You have diverse programming language experience');
  } else if (languages.length < 2) {
    feedback.push('Work on projects in different programming languages');
  }
  
  score = Math.min(Math.round(score), 100);
  
  return {
    score,
    repoCount,
    languages,
    totalStars,
    totalForks,
    feedback
  };
}

/**
 * Display GitHub analysis results
 * @param {object} userData
 * @param {object} analysis
 */
function displayGitHubResults(userData, analysis) {
  // Profile link
  const profileLink = document.getElementById('githubProfileLink');
  if (profileLink) {
    profileLink.href = userData.html_url;
    profileLink.textContent = userData.html_url;
  }
  
  // Username
  const usernameResult = document.getElementById('githubUsernameResult');
  if (usernameResult) {
    usernameResult.textContent = userData.login;
  }
  
  // Repository count
  const repoCount = document.getElementById('githubRepoCount');
  if (repoCount) {
    repoCount.textContent = analysis.repoCount;
  }
  
  // Top languages
  const languages = document.getElementById('githubLanguages');
  if (languages) {
    languages.textContent = analysis.languages.length > 0 
      ? analysis.languages.slice(0, 5).join(', ')
      : 'No languages detected';
  }
  
  // Score circle
  const scoreCircle = document.getElementById('githubScoreCircle');
  const scoreText = document.getElementById('githubScoreText');
  
  if (scoreCircle) {
    scoreCircle.style.background = `conic-gradient(var(--primary) ${analysis.score}%, var(--border) ${analysis.score}%)`;
  }
  
  if (scoreText) {
    scoreText.textContent = analysis.score + '%';
  }
  
  // Feedback
  const feedbackEl = document.getElementById('githubFeedback');
  if (feedbackEl) {
    feedbackEl.textContent = analysis.feedback.length > 0
      ? analysis.feedback.join('. ') + '.'
      : 'Great GitHub profile! Keep up the good work.';
  }
}

/**
 * Save GitHub data to user profile
 * @param {string} username
 * @param {object} analysis
 */
function saveGitHubData(username, analysis) {
  const user = getCurrentUser();
  if (!user) return;
  
  user.github = {
    username,
    repoCount: analysis.repoCount,
    languages: analysis.languages,
    score: analysis.score,
    feedback: analysis.feedback
  };
  
  saveUserData(user);
}
