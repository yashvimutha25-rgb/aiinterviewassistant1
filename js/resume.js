/* =========================================================
   PrepStack - RESUME LAB
   Resume upload, parsing, and ATS scoring
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  const uploadBox = document.getElementById('uploadBox');
  const chooseFileBtn = document.getElementById('chooseFileBtn');
  const resumeFile = document.getElementById('resumeFile');
  const analyzeBtn = document.getElementById('analyzeResumeBtn');
  
  if (!uploadBox || !chooseFileBtn || !resumeFile || !analyzeBtn) return;
  
  // File selection
  chooseFileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    resumeFile.click();
  });
  
  uploadBox.addEventListener('click', () => {
    resumeFile.click();
  });
  
  // Drag and drop
  uploadBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadBox.style.borderColor = 'var(--primary)';
    uploadBox.style.background = 'var(--primary-light)';
  });
  
  uploadBox.addEventListener('dragleave', () => {
    uploadBox.style.borderColor = 'var(--border)';
    uploadBox.style.background = 'transparent';
  });
  
  uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.style.borderColor = 'var(--border)';
    uploadBox.style.background = 'transparent';
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      resumeFile.files = files;
      updateFileName(files[0].name);
    }
  });
  
  // File name update
  resumeFile.addEventListener('change', () => {
    if (resumeFile.files.length > 0) {
      updateFileName(resumeFile.files[0].name);
    }
  });
  
  // Analyze button
  analyzeBtn.addEventListener('click', analyzeResume);
});

/**
 * Update file name display
 * @param {string} name
 */
function updateFileName(name) {
  const fileNameEl = document.getElementById('fileName');
  if (fileNameEl) {
    fileNameEl.textContent = name;
  }
}

/**
 * Analyze uploaded resume
 */
function analyzeResume() {
  const resumeFile = document.getElementById('resumeFile');
  
  if (!resumeFile || resumeFile.files.length === 0) {
    showToast('Please upload a resume file first.', 'warning');
    return;
  }
  
  const file = resumeFile.files[0];
  
  // Check file type
  if (!file.name.endsWith('.txt') && !file.name.endsWith('.pdf')) {
    showToast('Please upload a .txt or .pdf file.', 'error');
    return;
  }
  
  showToast('Analyzing resume...', 'info');
  
  const reader = new FileReader();
  
  reader.onload = function (e) {
    const content = e.target.result;
    processResume(content);
  };
  
  reader.onerror = function () {
    showToast('Error reading file. Please try again.', 'error');
  };
  
  reader.readAsText(file);
}

/**
 * Process resume content
 * @param {string} content
 */
function processResume(content) {
  // Extract information
  const extracted = extractResumeData(content);
  
  // Display extracted data
  displayExtractedData(extracted);
  
  // Calculate ATS score
  const atsResult = calculateATSScore(extracted, content);
  
  // Display ATS score
  displayATSScore(atsResult);
  
  // Save to user data
  saveResumeData(extracted, atsResult);
  
  showToast('Resume analyzed successfully!', 'success');
}

/**
 * Extract data from resume content
 * @param {string} content
 * @returns {object}
 */
function extractResumeData(content) {
  const lines = content.split('\n').map(line => line.trim()).filter(line => line);
  
  // Simple extraction logic
  const name = lines[0] || 'Unknown';
  
  // Extract skills (look for common skill keywords)
  const skillKeywords = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'React', 'Angular', 'Vue',
    'Node.js', 'Express', 'MongoDB', 'MySQL', 'PostgreSQL', 'AWS', 'Azure',
    'Docker', 'Kubernetes', 'Git', 'HTML', 'CSS', 'TypeScript', 'PHP',
    'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin', 'Flutter', 'React Native',
    'Machine Learning', 'AI', 'Data Science', 'Blockchain', 'IoT',
    'Communication', 'Leadership', 'Teamwork', 'Problem Solving'
  ];
  
  const skills = skillKeywords.filter(skill => 
    content.toLowerCase().includes(skill.toLowerCase())
  );
  
  // Extract projects
  const projects = [];
  const projectKeywords = ['project', 'built', 'developed', 'created', 'designed'];
  lines.forEach(line => {
    if (projectKeywords.some(keyword => line.toLowerCase().includes(keyword))) {
      projects.push(line);
    }
  });
  
  // Extract education
  const education = [];
  const eduKeywords = ['bachelor', 'master', 'phd', 'degree', 'university', 'college', 'b.tech', 'm.tech'];
  lines.forEach(line => {
    if (eduKeywords.some(keyword => line.toLowerCase().includes(keyword))) {
      education.push(line);
    }
  });
  
  // Extract experience
  const experience = lines.slice(0, 5).join(' ');
  
  return {
    name,
    skills: skills.slice(0, 10),
    projects: projects.slice(0, 3),
    education: education.slice(0, 2),
    experience
  };
}

/**
 * Display extracted data in UI
 * @param {object} data
 */
function displayExtractedData(data) {
  document.getElementById('extractedName').textContent = data.name;
  document.getElementById('extractedSkills').textContent = data.skills.length > 0 ? data.skills.join(', ') : 'None found';
  document.getElementById('extractedProjects').textContent = data.projects.length > 0 ? data.projects.join(', ') : 'None found';
  document.getElementById('extractedEducation').textContent = data.education.length > 0 ? data.education.join(', ') : 'None found';
  document.getElementById('extractedExperience').textContent = data.experience || 'None found';
}

/**
 * Calculate ATS score
 * @param {object} extracted
 * @param {string} content
 * @returns {object}
 */
function calculateATSScore(extracted, content) {
  let score = 0;
  const maxScore = 100;
  const suggestions = [];
  const missingSkills = [];
  
  // Skills (30 points)
  const skillsScore = Math.min((extracted.skills.length / 10) * 30, 30);
  score += skillsScore;
  
  if (extracted.skills.length < 5) {
    suggestions.push('Add more relevant skills to your resume');
    missingSkills.push('Technical Skills');
  }
  
  // Education (20 points)
  const eduScore = extracted.education.length > 0 ? 20 : 0;
  score += eduScore;
  
  if (extracted.education.length === 0) {
    suggestions.push('Add your educational qualifications');
  }
  
  // Projects (25 points)
  const projectScore = Math.min((extracted.projects.length / 3) * 25, 25);
  score += projectScore;
  
  if (extracted.projects.length < 2) {
    suggestions.push('Highlight more projects with quantifiable achievements');
  }
  
  // Experience (25 points)
  const expScore = extracted.experience.length > 50 ? 25 : 15;
  score += expScore;
  
  if (extracted.experience.length < 50) {
    suggestions.push('Add more details about your work experience');
  }
  
  // Formatting (bonus)
  const hasSections = content.toLowerCase().includes('skills') && 
                      content.toLowerCase().includes('education') &&
                      content.toLowerCase().includes('experience');
  if (hasSections) {
    score += 10;
  } else {
    suggestions.push('Use clear section headings (Skills, Education, Experience)');
  }
  
  score = Math.min(Math.round(score), 100);
  
  return {
    score,
    suggestions,
    missingSkills
  };
}

/**
 * Display ATS score in UI
 * @param {object} result
 */
function displayATSScore(result) {
  const circle = document.getElementById('atsCircle');
  const text = document.getElementById('atsPercentText');
  const missingSkills = document.getElementById('missingSkills');
  const suggestions = document.getElementById('atsSuggestions');
  
  if (circle) {
    circle.style.background = `conic-gradient(var(--primary) ${result.score}%, var(--border) ${result.score}%)`;
  }
  
  if (text) {
    text.textContent = result.score + '%';
  }
  
  if (missingSkills) {
    missingSkills.textContent = result.missingSkills.length > 0 
      ? result.missingSkills.join(', ') 
      : 'Great! No major missing skills detected.';
  }
  
  if (suggestions) {
    suggestions.textContent = result.suggestions.length > 0 
      ? result.suggestions.join('. ') + '.' 
      : 'Your resume looks good! Keep it up.';
  }
}

/**
 * Save resume data to user profile
 * @param {object} extracted
 * @param {object} atsResult
 */
function saveResumeData(extracted, atsResult) {
  const user = getCurrentUser();
  if (!user) return;
  
  user.resume = {
    ...user.resume,
    ...extracted,
    atsScore: atsResult.score,
    atsSuggestions: atsResult.suggestions
  };
  
  saveUserData(user);
}
