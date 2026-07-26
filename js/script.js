/* =========================================================
   PrepStack - GLOBAL UTILITIES
   Shared functions: theme, toasts, STT/TTS, webcam, particles
   ========================================================= */

/* ===================== THEME MANAGEMENT ===================== */

/**
 * Initialize theme system
 */
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'system';
  applyTheme(savedTheme);
  
  // Listen for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    const currentTheme = localStorage.getItem('theme') || 'system';
    if (currentTheme === 'system') {
      applyTheme('system');
    }
  });
}

/**
 * Apply theme to document
 * @param {string} theme - 'light', 'dark', or 'system'
 */
function applyTheme(theme) {
  const html = document.documentElement;
  
  if (theme === 'system') {
    html.removeAttribute('data-theme');
  } else {
    html.setAttribute('data-theme', theme);
  }
  
  localStorage.setItem('theme', theme);
}

/**
 * Toggle between light and dark themes
 */
function toggleTheme() {
  const currentTheme = localStorage.getItem('theme') || 'light';
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  applyTheme(newTheme);
  showToast(`Switched to ${newTheme} mode`, 'success');
}

/**
 * Get current theme
 * @returns {string}
 */
function getCurrentTheme() {
  return localStorage.getItem('theme') || 'system';
}

/* ===================== TOAST NOTIFICATIONS ===================== */

/**
 * Show toast notification
 * @param {string} message - Message to display
 * @param {string} type - Type: 'success', 'error', 'info', 'warning'
 * @param {number} duration - Duration in milliseconds (default: 3000)
 */
function showToast(message, type = 'info', duration = 3000) {
  const container = document.querySelector('.toast-container') || createToastContainer();
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">×</button>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/**
 * Create toast container if it doesn't exist
 * @returns {HTMLElement}
 */
function createToastContainer() {
  const container = document.createElement('div');
  container.className = 'toast-container';
  document.body.appendChild(container);
  return container;
}

/* ===================== SPEECH-TO-TEXT (STT) ===================== */

let recognition = null;
let isListening = false;

/**
 * Initialize speech recognition
 */
function initSpeechRecognition() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    console.warn('Speech recognition not supported in this browser.');
    return false;
  }
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = 'en-US';
  
  return true;
}

/**
 * Start listening for speech input
 * @param {Function} onResult - Callback with transcript
 * @param {Function} onEnd - Callback when listening ends
 */
function startListening(onResult, onEnd) {
  if (!recognition && !initSpeechRecognition()) {
    showToast('Speech recognition is not supported in your browser.', 'error');
    return;
  }
  
  if (isListening) {
    stopListening();
    return;
  }
  
  isListening = true;
  updateListenButton(true);
  
  recognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map(result => result[0].transcript)
      .join('');
    
    onResult(transcript, event.results[0].isFinal);
  };
  
  recognition.onerror = (event) => {
    console.error('Speech recognition error:', event.error);
    showToast('Error: ' + event.error, 'error');
    stopListening();
  };
  
  recognition.onend = () => {
    stopListening();
    if (onEnd) onEnd();
  };
  
  recognition.start();
}

/**
 * Stop speech recognition
 */
function stopListening() {
  if (recognition && isListening) {
    recognition.stop();
  }
  isListening = false;
  updateListenButton(false);
}

/**
 * Update listen button state
 * @param {boolean} listening
 */
function updateListenButton(listening) {
  const listenBtn = document.getElementById('listenBtn');
  if (listenBtn) {
    listenBtn.textContent = listening ? 'Stop Listening' : 'Start Speaking';
    listenBtn.classList.toggle('active', listening);
  }
  
  const transcriptionBox = document.getElementById('liveTranscript');
  if (transcriptionBox) {
    transcriptionBox.classList.toggle('listening', listening);
  }
}

/* ===================== TEXT-TO-SPEECH (TTS) ===================== */

/**
 * Speak text using Web Speech API
 * @param {string} text - Text to speak
 * @param {number} rate - Speech rate (0.1 to 10, default: 1)
 * @param {number} pitch - Speech pitch (0 to 2, default: 1)
 */
function speakText(text, rate = 1, pitch = 1) {
  if (!('speechSynthesis' in window)) {
    showToast('Text-to-speech is not supported in your browser.', 'error');
    return;
  }
  
  // Cancel any ongoing speech
  window.speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate;
  utterance.pitch = pitch;
  utterance.volume = 1;
  
  // Try to find a good voice
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(voice => 
    voice.name.includes('Google') || 
    voice.name.includes('Microsoft') ||
    voice.lang.startsWith('en')
  );
  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }
  
  window.speechSynthesis.speak(utterance);
}

/**
 * Stop text-to-speech
 */
function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/* ===================== WEBCAM ===================== */

let mediaStream = null;

/**
 * Start webcam
 * @param {HTMLVideoElement} videoElement - Video element to stream to
 * @returns {Promise<MediaStream>}
 */
async function startWebcam(videoElement) {
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ 
      video: { 
        width: 1280, 
        height: 720,
        facingMode: 'user'
      } 
    });
    
    videoElement.srcObject = mediaStream;
    await videoElement.play();
    
    return mediaStream;
  } catch (error) {
    console.error('Error accessing webcam:', error);
    showToast('Could not access webcam. Please check permissions.', 'error');
    throw error;
  }
}

/**
 * Stop webcam
 */
function stopWebcam() {
  if (mediaStream) {
    mediaStream.getTracks().forEach(track => track.stop());
    mediaStream = null;
  }
  
  const videoElement = document.getElementById('userVideo');
  if (videoElement) {
    videoElement.srcObject = null;
  }
}

/**
 * Toggle webcam on/off
 * @param {HTMLVideoElement} videoElement
 * @returns {Promise<boolean>}
 */
async function toggleWebcam(videoElement) {
  if (mediaStream) {
    stopWebcam();
    return false;
  } else {
    await startWebcam(videoElement);
    return true;
  }
}

/* ===================== PARTICLES BACKGROUND ===================== */

/**
 * Create floating particles in the background
 */
function createParticles() {
  const bg = document.querySelector('.animated-bg');
  if (!bg) return;
  
  const particleCount = 30;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 15 + 's';
    particle.style.animationDuration = (15 + Math.random() * 10) + 's';
    bg.appendChild(particle);
  }
}

/* ===================== FORM VALIDATION ===================== */

/**
 * Validate email format
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Validate required field
 * @param {string} value
 * @returns {boolean}
 */
function isRequired(value) {
  return value && value.trim().length > 0;
}

/**
 * Validate minimum length
 * @param {string} value
 * @param {number} minLength
 * @returns {boolean}
 */
function hasMinLength(value, minLength) {
  return value && value.trim().length >= minLength;
}

/**
 * Show field error
 * @param {HTMLElement} field
 * @param {string} message
 */
function showFieldError(field, message) {
  const errorEl = field.parentElement.querySelector('.field-error');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
  }
  field.style.borderColor = 'var(--danger)';
}

/**
 * Clear field error
 * @param {HTMLElement} field
 */
function clearFieldError(field) {
  const errorEl = field.parentElement.querySelector('.field-error');
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.style.display = 'none';
  }
  field.style.borderColor = 'var(--border)';
}

/**
 * Initialize form validation
 * @param {HTMLFormElement} form
 * @param {object} rules - Validation rules
 */
function initFormValidation(form, rules) {
  if (!form) return;
  
  Object.keys(rules).forEach(fieldId => {
    const field = form.querySelector(`#${fieldId}`);
    if (!field) return;
    
    const fieldRules = rules[fieldId];
    
    field.addEventListener('blur', () => {
      validateField(field, fieldRules);
    });
    
    field.addEventListener('input', () => {
      clearFieldError(field);
    });
  });
}

/**
 * Validate single field
 * @param {HTMLElement} field
 * @param {array} rules
 * @returns {boolean}
 */
function validateField(field, rules) {
  const value = field.value;
  
  for (const rule of rules) {
    if (rule.type === 'required' && !isRequired(value)) {
      showFieldError(field, rule.message || 'This field is required');
      return false;
    }
    if (rule.type === 'email' && value && !isValidEmail(value)) {
      showFieldError(field, rule.message || 'Please enter a valid email');
      return false;
    }
    if (rule.type === 'minLength' && value && value.length < rule.value) {
      showFieldError(field, rule.message || `Minimum ${rule.value} characters required`);
      return false;
    }
  }
  
  clearFieldError(field);
  return true;
}

/* ===================== LOADING STATES ===================== */

/**
 * Show loading spinner
 * @param {HTMLElement} element
 * @returns {HTMLElement}
 */
function showLoading(element) {
  const spinner = document.createElement('div');
  spinner.className = 'loading-overlay';
  spinner.innerHTML = '<div class="loading-spinner"></div>';
  element.style.position = 'relative';
  element.appendChild(spinner);
  return spinner;
}

/**
 * Hide loading spinner
 * @param {HTMLElement} spinner
 */
function hideLoading(spinner) {
  if (spinner && spinner.parentElement) {
    spinner.remove();
  }
}

/**
 * Show skeleton loading
 * @param {HTMLElement} container
 * @param {number} count
 */
function showSkeletons(container, count = 3) {
  if (!container) return;
  
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const skeleton = document.createElement('div');
    skeleton.className = 'skeleton';
    skeleton.style.height = '20px';
    skeleton.style.marginBottom = '12px';
    container.appendChild(skeleton);
  }
}

/* ===================== UTILITY FUNCTIONS ===================== */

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

/**
 * Format date to readable string
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
  const now = new Date();
  const diff = now - date;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
}

/**
 * Generate unique ID
 * @returns {string}
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/* ===================== INITIALIZATION ===================== */

document.addEventListener('DOMContentLoaded', function () {
  // Initialize theme system
  initTheme();
  
  // Create particles
  createParticles();
  
  // Initialize speech recognition
  initSpeechRecognition();
  
  // Theme toggle listeners
  document.querySelectorAll('.theme-toggle').forEach(toggle => {
    toggle.addEventListener('click', toggleTheme);
  });
  
  // Mobile menu toggle
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('show');
    });
  }
  
  // Sidebar toggle for dashboard pages
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebar = document.querySelector('.sidebar');
  
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('show');
    });
  }
  
  // Close sidebar when clicking outside on mobile
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 900) {
      const sidebar = document.querySelector('.sidebar');
      const menuToggle = document.getElementById('menuToggle');
      const sidebarToggle = document.getElementById('sidebarToggle');
      
      if (sidebar && !sidebar.contains(e.target) && 
          !menuToggle?.contains(e.target) && 
          !sidebarToggle?.contains(e.target)) {
        sidebar.classList.remove('show');
      }
    }
  });
});

/* ===================== EXPORT FOR GLOBAL ACCESS ===================== */

window.showToast = showToast;
window.toggleTheme = toggleTheme;
window.startListening = startListening;
window.stopListening = stopListening;
window.speakText = speakText;
window.stopSpeaking = stopSpeaking;
window.startWebcam = startWebcam;
window.stopWebcam = stopWebcam;
window.toggleWebcam = toggleWebcam;
window.debounce = debounce;
window.formatDate = formatDate;
window.generateId = generateId;
