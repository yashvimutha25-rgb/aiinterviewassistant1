/* =========================================================
   PrepStack - QUESTION BANK
   Browse, filter, and manage interview questions
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  loadQuestions();
  initFilters();
});

// ===================== QUESTION DATA =====================

const defaultQuestions = [
  { id: 1, type: 'technical', difficulty: 'basic', question: 'What is the difference between let, const, and var in JavaScript?' },
  { id: 2, type: 'technical', difficulty: 'basic', question: 'Explain the concept of DOM (Document Object Model).' },
  { id: 3, type: 'technical', difficulty: 'basic', question: 'What are the basic data types in JavaScript?' },
  { id: 4, type: 'technical', difficulty: 'intermediate', question: 'Explain the difference between == and === operators.' },
  { id: 5, type: 'technical', difficulty: 'intermediate', question: 'What is a closure in JavaScript and how does it work?' },
  { id: 6, type: 'technical', difficulty: 'intermediate', question: 'Describe the event loop and how JavaScript handles asynchronous operations.' },
  { id: 7, type: 'technical', difficulty: 'advanced', question: 'Explain the concept of prototypal inheritance in JavaScript.' },
  { id: 8, type: 'technical', difficulty: 'advanced', question: 'What are Promises and how do they differ from async/await?' },
  { id: 9, type: 'behavioral', difficulty: 'basic', question: 'Tell me about yourself and your background.' },
  { id: 10, type: 'behavioral', difficulty: 'basic', question: 'Why are you interested in this position?' },
  { id: 11, type: 'behavioral', difficulty: 'intermediate', question: 'Describe a challenging project you worked on and how you overcame obstacles.' },
  { id: 12, type: 'behavioral', difficulty: 'intermediate', question: 'Tell me about a time you had to work with a difficult team member.' },
  { id: 13, type: 'behavioral', difficulty: 'advanced', question: 'Describe a situation where you had to make a difficult decision with incomplete information.' },
  { id: 14, type: 'behavioral', difficulty: 'advanced', question: 'Tell me about a time you failed and what you learned from it.' },
  { id: 15, type: 'hr', difficulty: 'basic', question: 'What are your greatest strengths?' },
  { id: 16, type: 'hr', difficulty: 'basic', question: 'What are your weaknesses and how are you working to improve them?' },
  { id: 17, type: 'hr', difficulty: 'intermediate', question: 'Where do you see yourself in 5 years?' },
  { id: 18, type: 'hr', difficulty: 'intermediate', question: 'Why should we hire you over other candidates?' },
  { id: 19, type: 'hr', difficulty: 'advanced', question: 'Describe your ideal work environment and company culture.' },
  { id: 20, type: 'hr', difficulty: 'advanced', question: 'What is your expected salary range and why?' }
];

// ===================== LOAD QUESTIONS =====================

function loadQuestions() {
  const questionsList = document.getElementById('questionsList');
  if (!questionsList) return;

  // Try to load from localStorage, otherwise use defaults
  let questions = defaultQuestions;
  const saved = localStorage.getItem('customQuestions');
  if (saved) {
    try {
      const custom = JSON.parse(saved);
      if (Array.isArray(custom) && custom.length > 0) {
        questions = [...custom, ...defaultQuestions];
      }
    } catch (e) {
      console.error('Error loading custom questions:', e);
    }
  }

  // Store questions globally for filtering
  window.allQuestions = questions;
  
  // Display all questions initially
  displayQuestions(questions);
}

// ===================== DISPLAY QUESTIONS =====================

function displayQuestions(questions) {
  const questionsList = document.getElementById('questionsList');
  if (!questionsList) return;

  if (questions.length === 0) {
    questionsList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <p>No questions found matching your filters.</p>
      </div>
    `;
    return;
  }

  questionsList.innerHTML = questions.map(q => `
    <div class="question-item" data-id="${q.id}" data-type="${q.type}" data-difficulty="${q.difficulty}">
      <div class="q-header">
        <div class="q-tags">
          <span class="q-tag type-${q.type}">${q.type}</span>
          <span class="q-tag difficulty-${q.difficulty}">${q.difficulty}</span>
        </div>
      </div>
      <p class="q-text">${escapeHtml(q.question)}</p>
    </div>
  `).join('');
}

// ===================== FILTER QUESTIONS =====================

function initFilters() {
  const typeFilter = document.getElementById('filterType');
  const difficultyFilter = document.getElementById('filterDifficulty');
  const searchInput = document.getElementById('searchQuestions');

  if (typeFilter) {
    typeFilter.addEventListener('change', applyFilters);
  }

  if (difficultyFilter) {
    difficultyFilter.addEventListener('change', applyFilters);
  }

  if (searchInput) {
    searchInput.addEventListener('input', debounce(applyFilters, 300));
  }
}

function applyFilters() {
  if (!window.allQuestions) return;

  const typeFilter = document.getElementById('filterType')?.value || 'all';
  const difficultyFilter = document.getElementById('filterDifficulty')?.value || 'all';
  const searchTerm = document.getElementById('searchQuestions')?.value.toLowerCase() || '';

  let filtered = window.allQuestions;

  // Filter by type
  if (typeFilter !== 'all') {
    filtered = filtered.filter(q => q.type === typeFilter);
  }

  // Filter by difficulty
  if (difficultyFilter !== 'all') {
    filtered = filtered.filter(q => q.difficulty === difficultyFilter);
  }

  // Filter by search term
  if (searchTerm) {
    filtered = filtered.filter(q => 
      q.question.toLowerCase().includes(searchTerm)
    );
  }

  displayQuestions(filtered);
}

// ===================== UTILITY FUNCTIONS =====================

/**
 * Escape HTML to prevent XSS
 * @param {string} text
 * @returns {string}
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Debounce function to limit execution rate
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function}
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}