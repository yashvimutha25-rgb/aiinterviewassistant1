/* =========================================================
   PrepStack - AUTHENTICATION SYSTEM
   Handles registration, login, logout, and session management
   with persistent login state across page refreshes
   ========================================================= */

// ===================== SESSION MANAGEMENT =====================

/**
 * Initialize demo users from data/users.json into localStorage
 * Only loads if localStorage has no users yet
 */
function initDemoUsers() {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  if (users.length === 0) {
    fetch('data/users.json')
      .then(response => response.json())
      .then(data => {
        if (data.users && data.users.length > 0) {
          localStorage.setItem('users', JSON.stringify(data.users));
        }
      })
      .catch(err => console.log('No demo users file found'));
  }
}

/**
 * Check if user is logged in and redirect if not
 * @returns {boolean}
 */
function requireAuth() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

/**
 * Get current logged-in user from sessionStorage or localStorage
 * Checks sessionStorage first (non-remembered sessions), then localStorage
 * @returns {object|null}
 */
function getCurrentUser() {
  try {
    // Check sessionStorage first (for non-remembered sessions)
    let email = sessionStorage.getItem('currentUserEmail');

    if (!email) {
      // Fall back to localStorage (for remembered sessions)
      email = localStorage.getItem('currentUserEmail');
    }

    if (!email) return null;

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email);

    if (!user) {
      // User not found, clear session
      sessionStorage.removeItem('currentUserEmail');
      localStorage.removeItem('currentUserEmail');
      return null;
    }

    return user;
  } catch (e) {
    console.error('Error getting current user:', e);
    return null;
  }
}

/**
 * Save user data and keep session active
 * Stores session in sessionStorage or localStorage based on rememberMe flag
 * @param {object} user
 */
function saveUserData(user) {
  try {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const index = users.findIndex(u => u.email === user.email);

    if (index !== -1) {
      users[index] = user;
    } else {
      users.push(user);
    }

    localStorage.setItem('users', JSON.stringify(users));

    // Store session in the appropriate storage based on rememberMe
    const rememberMe = localStorage.getItem('rememberMe') === 'true';
    if (rememberMe) {
      localStorage.setItem('currentUserEmail', user.email);
    } else {
      sessionStorage.setItem('currentUserEmail', user.email);
    }
  } catch (e) {
    console.error('Error saving user data:', e);
    showToast('Error saving data. Please try again.', 'error');
  }
}

/**
 * Logout user and clear session from both storages
 */
function logout() {
  // Auto-save any pending profile changes before logout
  autoSaveProfile();

  sessionStorage.removeItem('currentUserEmail');
  localStorage.removeItem('currentUserEmail');
  localStorage.removeItem('rememberMe');
  window.location.href = 'login.html';
}

/**
 * Auto-save profile data before page unload or logout
 * Saves any pending changes to the user's name in settings
 */
function autoSaveProfile() {
  const user = getCurrentUser();
  if (!user) return;

  // Save name if changed
  const nameInput = document.getElementById('settingsName');
  if (nameInput && nameInput.value.trim() && nameInput.value.trim() !== user.name) {
    user.name = nameInput.value.trim();
    saveUserData(user);
  }
}

/**
 * Set up auto-save for profile fields on the settings page
 * Saves changes with a debounce delay
 */
function setupAutoSave() {
  const profileInputs = document.querySelectorAll('#settingsName, #apiKeyInput');

  profileInputs.forEach(input => {
    let timeoutId;
    input.addEventListener('input', function () {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(function () {
        autoSaveProfile();
        showAutoSaveStatus('saved');
      }, 1000); // Auto-save after 1 second of inactivity
    });
  });

  // Save on page unload (before refresh/close)
  window.addEventListener('beforeunload', function () {
    autoSaveProfile();
  });

  // Save before logout
  const logoutButtons = document.querySelectorAll('.sidebar-logout, #logoutBtn');
  logoutButtons.forEach(btn => {
    btn.addEventListener('click', function () {
      autoSaveProfile();
    });
  });
}

/**
 * Show auto-save status indicator
 * @param {string} status - 'saved', 'saving', or 'unsaved'
 */
function showAutoSaveStatus(status) {
  const indicator = document.getElementById('autoSaveIndicator');
  if (!indicator) return;

  const dot = indicator.querySelector('.auto-save-dot');
  const text = indicator.querySelector('.auto-save-text');

  if (dot) {
    dot.className = 'auto-save-dot ' + status;
  }

  if (text) {
    text.textContent = status === 'saved' ? 'Saved' : status === 'saving' ? 'Saving...' : 'Unsaved changes';
  }
}

// ===================== REGISTRATION =====================
document.addEventListener('DOMContentLoaded', function () {
  initDemoUsers();

  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value.trim();
      const errorMsg = document.getElementById('errorMsg');

      // Validation
      if (!name || !email || !password) {
        errorMsg.textContent = 'Please fill in all fields.';
        showToast('Please fill in all fields.', 'warning');
        return;
      }

      if (password.length < 6) {
        errorMsg.textContent = 'Password must be at least 6 characters.';
        showToast('Password must be at least 6 characters.', 'warning');
        return;
      }

      if (!email.includes('@') || !email.includes('.')) {
        errorMsg.textContent = 'Please enter a valid email address.';
        showToast('Please enter a valid email address.', 'warning');
        return;
      }

      // Check if user exists
      let users = [];
      try {
        users = JSON.parse(localStorage.getItem('users') || '[]');
      } catch (e) {
        users = [];
      }

      const existingUser = users.find(u => u.email === email);
      if (existingUser) {
        errorMsg.textContent = 'An account with this email already exists.';
        showToast('An account with this email already exists.', 'error');
        return;
      }

      // Create new user
      const newUser = {
        name: name,
        email: email,
        password: password, // Note: In production, hash this!
        createdAt: new Date().toISOString(),
        resume: {
          skills: [],
          projects: [],
          education: [],
          experience: '',
          atsScore: 0,
          atsSuggestions: []
        },
        github: {
          username: '',
          repoCount: 0,
          languages: [],
          score: 0,
          feedback: ''
        },
        linkedin: {
          headline: '',
          skills: [],
          score: 0,
          feedback: ''
        },
        jobMatch: {
          matchPercent: 0,
          matchedSkills: [],
          missingSkills: []
        },
        interview: {
          totalQuestions: 0,
          answered: 0,
          score: 0,
          strengths: [],
          weaknesses: []
        },
        reports: []
      };

      // Save user
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      localStorage.setItem('currentUserEmail', email);

      showToast('Account created successfully! Welcome to PrepStack!', 'success');

      // Redirect to dashboard
      setTimeout(function () {
        window.location.href = 'dashboard.html';
      }, 800);
    });
  }
});

// ===================== LOGIN =====================
document.addEventListener('DOMContentLoaded', function () {
  initDemoUsers();

  // If already logged in, redirect to dashboard
  const existingUser = getCurrentUser();
  if (existingUser && document.getElementById('loginForm')) {
    window.location.href = 'dashboard.html';
    return;
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value.trim();
      const rememberMe = document.getElementById('rememberMe')?.checked || false;
      const errorMsg = document.getElementById('errorMsg');

      if (!email || !password) {
        errorMsg.textContent = 'Please enter email and password.';
        showToast('Please enter email and password.', 'warning');
        return;
      }

      // Get users
      let users = [];
      try {
        users = JSON.parse(localStorage.getItem('users') || '[]');
      } catch (e) {
        users = [];
      }

      const user = users.find(u => u.email === email && u.password === password);

      if (!user) {
        errorMsg.textContent = 'Invalid email or password.';
        showToast('Invalid email or password.', 'error');
        return;
      }

      // Set session with Remember Me support
      localStorage.setItem('rememberMe', rememberMe.toString());
      if (rememberMe) {
        localStorage.setItem('currentUserEmail', email);
      } else {
        sessionStorage.setItem('currentUserEmail', email);
      }

      showToast('Welcome back, ' + user.name + '!', 'success');

      // Redirect to dashboard
      setTimeout(function () {
        window.location.href = 'dashboard.html';
      }, 800);
    });
  }
});

// ===================== LOGOUT =====================
document.addEventListener('DOMContentLoaded', function () {
  // Handle logout clicks
  const logoutLinks = document.querySelectorAll('.sidebar-logout');
  logoutLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      logout();
    });
  });
});

// ===================== SESSION CHECK =====================
document.addEventListener('DOMContentLoaded', function () {
  // Protected pages that require login
  const protectedPages = [
    'dashboard.html',
    'resume.html',
    'github.html',
    'linkedin.html',
    'job-description.html',
    'interview.html',
    'report.html',
    'settings.html'
  ];

  const currentPage = window.location.pathname.split('/').pop();
  const isProtected = protectedPages.indexOf(currentPage) !== -1;

  if (isProtected) {
    const user = getCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return;
    }

    // Update welcome message
    const welcomeEl = document.getElementById('welcomeUser');
    if (welcomeEl) {
      welcomeEl.textContent = 'Welcome, ' + user.name;
    }
  }

  // Set up auto-save on settings page
  if (currentPage === 'settings.html') {
    setupAutoSave();
  }
});
