/* =========================================================
   PrepStack - RESUME / JOB DESCRIPTION MATCHER
   Compares resume text against job descriptions,
   identifies missing skills, generates tailored questions
   ========================================================= */

/**
 * Compare resume text against a job description
 * @param {string} resumeText - User's resume content
 * @param {string} jobDesc - Job description text
 * @returns {object} Match results
 */
function matchResumeToJob(resumeText, jobDesc) {
  const resumeLower = resumeText.toLowerCase();
  const jdLower = jobDesc.toLowerCase();

  // Extract skills from both texts
  const resumeSkills = extractSkills(resumeText);
  const jdSkills = extractSkills(jobDesc);

  // Find matched and missing skills
  const matchedSkills = jdSkills.filter(skill => 
    resumeLower.includes(skill.toLowerCase())
  );
  
  const missingSkills = jdSkills.filter(skill => 
    !resumeLower.includes(skill.toLowerCase())
  );

  // Calculate match percentage
  const matchPercent = jdSkills.length > 0 
    ? Math.round((matchedSkills.length / jdSkills.length) * 100)
    : 0;

  // Extract key requirements from JD
  const requirements = extractRequirements(jobDesc);

  return {
    resumeSkills,
    jdSkills,
    matchedSkills,
    missingSkills,
    matchPercent,
    requirements,
    recommendations: generateRecommendations(missingSkills, requirements),
    tailoredQuestions: generateTailoredQuestions(matchedSkills, missingSkills, requirements)
  };
}

/**
 * Extract technical and domain skills from text
 * @param {string} text
 * @returns {string[]}
 */
function extractSkills(text) {
  const commonSkills = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'Go', 'Rust',
    'React', 'Angular', 'Vue', 'Node.js', 'Express', 'Django', 'Flask', 'Spring Boot',
    'SQL', 'NoSQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis',
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Jenkins',
    'Git', 'REST', 'GraphQL', 'API', 'Microservices',
    'HTML', 'CSS', 'SASS', 'Tailwind', 'Bootstrap',
    'Agile', 'Scrum', 'Jira', 'Confluence',
    'Machine Learning', 'Deep Learning', 'NLP', 'TensorFlow', 'PyTorch',
    'Data Analysis', 'Data Science', 'Statistics', 'Tableau', 'Power BI',
    'Product Management', 'Strategy', 'Roadmap', 'User Research',
    'Digital Marketing', 'SEO', 'SEM', 'Content Strategy', 'Social Media',
    'Sales', 'CRM', 'Salesforce', 'Negotiation', 'Cold Calling',
    'Design', 'Figma', 'Sketch', 'UX', 'UI', 'Prototyping',
    'Communication', 'Leadership', 'Team Management', 'Problem Solving',
    'Project Management', 'Stakeholder Management', 'Presentation'
  ];

  return commonSkills.filter(skill => 
    text.toLowerCase().includes(skill.toLowerCase())
  );
}

/**
 * Extract key requirements from job description
 * @param {string} text
 * @returns {Array<{type: string, text: string}>}
 */
function extractRequirements(text) {
  const requirements = [];
  const lines = text.split('\n');
  
  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;

    // Detect requirement categories
    if (/years?\s*(of\s*)?experience/i.test(trimmed)) {
      requirements.push({ type: 'experience', text: trimmed });
    } else if (/bachelor|master|phd|degree|education/i.test(trimmed)) {
      requirements.push({ type: 'education', text: trimmed });
    } else if (/certification|certified|license/i.test(trimmed)) {
      requirements.push({ type: 'certification', text: trimmed });
    } else if (/skill|proficient|expertise|knowledge\s*of/i.test(trimmed)) {
      requirements.push({ type: 'skill', text: trimmed });
    } else if (/responsible|duties|will\s*(\w+\s*){0,2}(manage|lead|develop|design|build)/i.test(trimmed)) {
      requirements.push({ type: 'responsibility', text: trimmed });
    }
  });

  return requirements.slice(0, 15); // Limit to 15
}

/**
 * Generate recommendations based on missing skills
 * @param {string[]} missingSkills
 * @param {Array} requirements
 * @returns {string[]}
 */
function generateRecommendations(missingSkills, requirements) {
  const recs = [];

  if (missingSkills.length > 0) {
    const topMissing = missingSkills.slice(0, 5).join(', ');
    recs.push(`Add the following missing skills to your resume: ${topMissing}`);
    recs.push('Consider adding projects or experience that demonstrate these skills');
  }

  requirements.forEach(req => {
    if (req.type === 'experience' && recs.length < 5) {
      recs.push(`Highlight relevant experience matching: "${req.text.substring(0, 60)}..."`);
    }
  });

  if (recs.length === 0) {
    recs.push('Your resume appears well-matched to this job description!');
  }

  return recs.slice(0, 5);
}

/**
 * Generate tailored interview questions based on resume vs JD analysis
 * @param {string[]} matchedSkills
 * @param {string[]} missingSkills
 * @param {Array} requirements
 * @returns {Array<{question: string, type: string, difficulty: string, source: string}>}
 */
function generateTailoredQuestions(matchedSkills, missingSkills, requirements) {
  const questions = [];

  // Questions based on matched skills (to validate depth)
  matchedSkills.slice(0, 3).forEach(skill => {
    questions.push({
      question: `You listed ${skill} as a skill. Can you describe a project where you applied ${skill} to solve a real problem?`,
      type: 'technical',
      difficulty: 'intermediate',
      source: 'resume-match'
    });
  });

  // Questions based on missing skills (to gauge awareness)
  missingSkills.slice(0, 3).forEach(skill => {
    questions.push({
      question: `This role requires ${skill}. What experience do you have with ${skill}, and how would you approach learning it if needed?`,
      type: 'technical',
      difficulty: 'basic',
      source: 'skill-gap'
    });
  });

  // Questions based on key requirements
  requirements.slice(0, 2).forEach(req => {
    if (req.type === 'experience') {
      questions.push({
        question: `The role mentions "${req.text.substring(0, 50)}...". Can you walk through a specific example from your background that demonstrates this?`,
        type: 'behavioral',
        difficulty: 'intermediate',
        source: 'requirement'
      });
    }
  });

  return questions;
}

/**
 * Get overall match assessment
 * @param {object} matchResult
 * @returns {string}
 */
function getMatchAssessment(matchResult) {
  const { matchPercent, matchedSkills, missingSkills } = matchResult;
  
  if (matchPercent >= 80) return 'Strong Match';
  if (matchPercent >= 60) return 'Good Match';
  if (matchPercent >= 40) return 'Partial Match';
  return 'Weak Match';
}

// Export for global use
window.matchResumeToJob = matchResumeToJob;
window.getMatchAssessment = getMatchAssessment;
window.generateTailoredQuestions = generateTailoredQuestions;
