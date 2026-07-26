/* =========================================================
   PrepStack - SETTINGS
   Profile management, API key configuration, and auto-save
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  const saveProfileBtn = document.getElementById('saveProfileBtn');
  const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
  const clearDataBtn = document.getElementById('clearDataBtn');

  // Load current user data
  loadUserSettings();

  // Save profile (manual button)
  if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', saveProfile);
  }

  // Save API key
  if (saveApiKeyBtn) {
    saveApiKeyBtn.addEventListener('click', saveApiKey);
  }

  // Clear data
  if (clearDataBtn) {
    clearDataBtn.addEventListener('click', clearAllData);
  }

  // ===================== AUTO-SAVE PROFILE =====================
  // Auto-save profile changes with debounce
  const nameInput = document.getElementById('settingsName');
  if (nameInput) {
    let saveTimeout;
    nameInput.addEventListener('input', function () {
      // Show "Saving..." status
      showAutoSaveStatus('saving');

      clearTimeout(saveTimeout);
      saveTimeout = setTimeout(function () {
        autoSaveProfile();
        showAutoSaveStatus('saved');
      }, 1000); // Auto-save after 1 second of inactivity
    });
  }

  // Auto-save API key changes with debounce
  const apiKeyInput = document.getElementById('apiKeyInput');
  if (apiKeyInput) {
    let apiKeyTimeout;
    apiKeyInput.addEventListener('input', function () {
      showAutoSaveStatus('saving');

      clearTimeout(apiKeyTimeout);
      apiKeyTimeout = setTimeout(function () {
        saveApiKeyAuto();
        showAutoSaveStatus('saved');
      }, 1000);
    });
  }

  // Save on page unload (before refresh/close)
  window.addEventListener('beforeunload', function () {
    autoSaveProfile();
    saveApiKeyAuto();
  });
});

/**
 * Load user settings into form
 */
function loadUserSettings() {
  const user = getCurrentUser();
  if (!user) return;

  const nameInput = document.getElementById('settingsName');
  const emailInput = document.getElementById('settingsEmail');
  const apiKeyInput = document.getElementById('apiKeyInput');

  if (nameInput) nameInput.value = user.name || '';
  if (emailInput) emailInput.value = user.email || '';
  if (apiKeyInput) apiKeyInput.value = getGeminiApiKey();
}

/**
 * Save profile changes (manual button)
 */
function saveProfile() {
  const user = getCurrentUser();
  if (!user) {
    showToast('Please login to save profile.', 'error');
    return;
  }

  const nameInput = document.getElementById('settingsName');
  const newName = nameInput.value.trim();

  if (!newName) {
    showToast('Name cannot be empty.', 'warning');
    return;
  }

  user.name = newName;
  saveUserData(user);

  showToast('Profile updated successfully!', 'success');
  showAutoSaveStatus('saved');
}

/**
 * Auto-save profile changes
 * Called by auto-save event listeners and beforeunload
 */
function autoSaveProfile() {
  const user = getCurrentUser();
  if (!user) return;

  const nameInput = document.getElementById('settingsName');
  if (nameInput && nameInput.value.trim() && nameInput.value.trim() !== user.name) {
    user.name = nameInput.value.trim();
    saveUserData(user);
  }
}

/**
 * Save API key
 */
function saveApiKey() {
  const apiKeyInput = document.getElementById('apiKeyInput');
  const apiKey = apiKeyInput.value.trim();

  if (!apiKey) {
    showToast('Please enter an API key.', 'warning');
    return;
  }

  saveGeminiApiKey(apiKey);
  
  // Mask the API key for security
  if (apiKeyInput) {
    apiKeyInput.value = '•'.repeat(Math.min(apiKey.length, 20));
    apiKeyInput.setAttribute('data-masked', 'true');
    apiKeyInput.setAttribute('data-actual-key', apiKey);
  }
  
  showToast('API key saved and masked successfully!', 'success');
  showAutoSaveStatus('saved');
}

/**
 * Auto-save API key changes
 * Called by auto-save event listeners and beforeunload
 */
function saveApiKeyAuto() {
  const apiKeyInput = document.getElementById('apiKeyInput');
  if (!apiKeyInput) return;

  const apiKey = apiKeyInput.value.trim();
  if (apiKey) {
    saveGeminiApiKey(apiKey);
  }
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

/**
 * Clear all user data
 */
function clearAllData() {
  if (!confirm('Are you sure you want to clear all your data? This action cannot be undone.')) {
    return;
  }

  const user = getCurrentUser();
  if (!user) return;

  // Clear user data
  user.resume = {
    skills: [],
    projects: [],
    education: [],
    experience: '',
    atsScore: 0,
    atsSuggestions: []
  };
  user.github = {
    username: '',
    repoCount: 0,
    languages: [],
    score: 0,
    feedback: ''
  };
  user.linkedin = {
    headline: '',
    skills: [],
    score: 0,
    feedback: ''
  };
  user.jobMatch = {
    matchPercent: 0,
    matchedSkills: [],
    missingSkills: []
  };
  user.interview = {
    totalQuestions: 0,
    answered: 0,
    score: 0,
    strengths: [],
    weaknesses: []
  };
  user.reports = [];

  // Save cleared data
  saveUserData(user);

  showToast('All data cleared successfully!', 'success');

  // Reload page to reflect changes
  setTimeout(() => {
    window.location.reload();
  }, 1000);
}
