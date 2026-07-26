/* =========================================================
   PrepStack - INTERVIEW SETTINGS
   Device selection, interviewer personality, and pre-interview setup
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  // Load saved settings
  loadSavedSettings();
  
  // Initialize device enumeration
  enumerateDevices();
  
  // Personality selection
  initPersonalitySelection();
  
  // Camera preview
  initCameraPreview();
  
  // Audio level monitoring
  initAudioLevelMonitor();
  
  // Connection status
  monitorConnection();
  
  // Button handlers
  const saveBtn = document.getElementById('saveSettingsBtn');
  const startBtn = document.getElementById('startInterviewBtn');
  
  if (saveBtn) {
    saveBtn.addEventListener('click', saveSettings);
  }
  
  if (startBtn) {
    startBtn.addEventListener('click', startInterviewFromSettings);
  }
});

// ===================== INTERVIEWER PERSONALITIES =====================

const personalities = {
  'professional-male': {
    name: 'Professional Male',
    voice: { pitch: 0.9, rate: 1.0 },
    avatar: '👨‍💼',
    style: 'formal',
    greeting: 'Good day. I am your AI interviewer. Let us begin with your introduction.'
  },
  'professional-female': {
    name: 'Professional Female',
    voice: { pitch: 1.1, rate: 1.0 },
    avatar: '👩‍💼',
    style: 'polite',
    greeting: 'Hello. I am your AI interviewer. Please tell me about yourself.'
  },
  'friendly-coach': {
    name: 'Friendly Coach',
    voice: { pitch: 1.0, rate: 1.05 },
    avatar: '😊',
    style: 'encouraging',
    greeting: 'Hi there! I am here to help you practice and improve. Let us start with a simple question - tell me about yourself!'
  },
  'senior-technical': {
    name: 'Senior Technical',
    voice: { pitch: 0.85, rate: 0.95 },
    avatar: '🧑‍🔬',
    style: 'technical',
    greeting: 'Welcome. I will be evaluating your technical skills today. Let us begin - what is your strongest technical area?'
  },
  'hr-interviewer': {
    name: 'HR Interviewer',
    voice: { pitch: 1.0, rate: 1.0 },
    avatar: '👔',
    style: 'behavioral',
    greeting: 'Hello! I am here to learn more about you and your experience. Tell me, what interests you about this role?'
  }
};

let selectedPersonality = 'professional-male';

/**
 * Initialize personality selection
 */
function initPersonalitySelection() {
  const cards = document.querySelectorAll('.personality-card');
  
  cards.forEach(card => {
    card.addEventListener('click', () => {
      // Remove active state from all cards
      cards.forEach(c => {
        c.style.borderColor = 'var(--border)';
        c.style.background = 'transparent';
      });
      
      // Add active state to selected card
      card.style.borderColor = 'var(--primary)';
      card.style.background = 'var(--primary-light)';
      
      // Save selection
      selectedPersonality = card.dataset.personality;
      localStorage.setItem('selectedPersonality', selectedPersonality);
      
      showToast('Personality selected: ' + personalities[selectedPersonality].name, 'success');
    });
  });
  
  // Load saved personality
  const saved = localStorage.getItem('selectedPersonality');
  if (saved && personalities[saved]) {
    selectedPersonality = saved;
    const activeCard = document.querySelector(`[data-personality="${saved}"]`);
    if (activeCard) {
      activeCard.style.borderColor = 'var(--primary)';
      activeCard.style.background = 'var(--primary-light)';
    }
  }
}

// ===================== DEVICE ENUMERATION =====================

/**
 * Enumerate available devices (cameras, microphones, speakers)
 */
async function enumerateDevices() {
  try {
    // Request permissions first
    await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    
    const devices = await navigator.mediaDevices.enumerateDevices();
    
    const cameraSelect = document.getElementById('cameraSelect');
    const microphoneSelect = document.getElementById('microphoneSelect');
    const speakerSelect = document.getElementById('speakerSelect');
    
    // Populate cameras
    const cameras = devices.filter(d => d.kind === 'videoinput');
    if (cameraSelect && cameras.length > 0) {
      cameraSelect.innerHTML = cameras.map((cam, i) => 
        `<option value="${cam.deviceId}">${cam.label || `Camera ${i + 1}`}</option>`
      ).join('');
    }
    
    // Populate microphones
    const microphones = devices.filter(d => d.kind === 'audioinput');
    if (microphoneSelect && microphones.length > 0) {
      microphoneSelect.innerHTML = microphones.map((mic, i) => 
        `<option value="${mic.deviceId}">${mic.label || `Microphone ${i + 1}`}</option>`
      ).join('');
    }
    
    // Populate speakers (if supported)
    const speakers = devices.filter(d => d.kind === 'audiooutput');
    if (speakerSelect && speakers.length > 0) {
      speakerSelect.innerHTML = speakers.map((spk, i) => 
        `<option value="${spk.deviceId}">${spk.label || `Speaker ${i + 1}`}</option>`
      ).join('');
    } else if (speakerSelect) {
      speakerSelect.innerHTML = '<option value="default">Default Speaker</option>';
    }
    
  } catch (error) {
    console.error('Error enumerating devices:', error);
    showToast('Could not access devices. Please check permissions.', 'error');
    
    // Add fallback options when permission is denied
    const cameraSelect = document.getElementById('cameraSelect');
    const microphoneSelect = document.getElementById('microphoneSelect');
    const speakerSelect = document.getElementById('speakerSelect');
    
    if (cameraSelect) {
      cameraSelect.innerHTML = '<option value="">No camera access</option>';
    }
    if (microphoneSelect) {
      microphoneSelect.innerHTML = '<option value="">No microphone access</option>';
    }
    if (speakerSelect) {
      speakerSelect.innerHTML = '<option value="default">Default Speaker</option>';
    }
  }
}

// ===================== CAMERA PREVIEW =====================

let previewStream = null;

/**
 * Initialize camera preview
 */
function initCameraPreview() {
  const startBtn = document.getElementById('startPreviewBtn');
  const video = document.getElementById('cameraPreview');
  const placeholder = document.getElementById('cameraPlaceholder');
  
  if (!startBtn || !video) return;
  
  startBtn.addEventListener('click', async () => {
    if (previewStream) {
      // Stop preview
      stopPreview();
      startBtn.textContent = 'Start Camera Preview';
    } else {
      // Start preview
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720 } 
        });
        
        previewStream = stream;
        video.srcObject = stream;
        await video.play();
        
        video.style.display = 'block';
        placeholder.style.display = 'none';
        startBtn.textContent = 'Stop Camera Preview';
        
      } catch (error) {
        console.error('Error starting preview:', error);
        showToast('Could not access camera.', 'error');
      }
    }
  });
}

/**
 * Stop camera preview
 */
function stopPreview() {
  if (previewStream) {
    previewStream.getTracks().forEach(track => track.stop());
    previewStream = null;
  }
  
  const video = document.getElementById('cameraPreview');
  const placeholder = document.getElementById('cameraPlaceholder');
  
  if (video) {
    video.style.display = 'none';
  }
  if (placeholder) {
    placeholder.style.display = 'block';
  }
}

// ===================== AUDIO LEVEL MONITORING =====================

let audioContext = null;
let analyser = null;
let microphone = null;

/**
 * Initialize audio level monitoring
 */
async function initAudioLevelMonitor() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioContext.createAnalyser();
    microphone = audioContext.createMediaStreamSource(stream);
    
    microphone.connect(analyser);
    analyser.fftSize = 256;
    
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    const levelBar = document.getElementById('audioLevelBar');
    
    function updateLevel() {
      if (!analyser) return;
      
      analyser.getByteFrequencyData(dataArray);
      
      const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
      const level = Math.min((average / 128) * 100, 100);
      
      if (levelBar) {
        levelBar.style.width = level + '%';
      }
      
      requestAnimationFrame(updateLevel);
    }
    
    updateLevel();
    
  } catch (error) {
    console.error('Error accessing microphone:', error);
  }
}

// ===================== CONNECTION MONITORING =====================

/**
 * Monitor internet connection status
 */
function monitorConnection() {
  const statusEl = document.getElementById('connectionStatus');
  const barEl = document.getElementById('connectionBar');
  
  function updateConnectionStatus() {
    if (!navigator.onLine) {
      if (statusEl) {
        statusEl.textContent = 'Offline';
        statusEl.style.color = 'var(--danger)';
      }
      if (barEl) barEl.style.width = '0%';
    } else {
      // Simulate connection quality (in real app, measure actual speed)
      const quality = Math.min(Math.random() * 30 + 70, 100);
      
      if (statusEl) {
        statusEl.textContent = quality > 80 ? 'Excellent' : quality > 50 ? 'Good' : 'Fair';
        statusEl.style.color = quality > 80 ? 'var(--success)' : quality > 50 ? 'var(--warning)' : 'var(--danger)';
      }
      if (barEl) barEl.style.width = quality + '%';
    }
  }
  
  updateConnectionStatus();
  setInterval(updateConnectionStatus, 5000);
}

// ===================== SETTINGS MANAGEMENT =====================

/**
 * Save interview settings
 */
function saveSettings() {
  const settings = {
    personality: selectedPersonality,
    camera: document.getElementById('cameraSelect')?.value || '',
    microphone: document.getElementById('microphoneSelect')?.value || '',
    speaker: document.getElementById('speakerSelect')?.value || '',
    backgroundBlur: document.getElementById('backgroundBlur')?.checked || false,
    noiseSuppression: document.getElementById('noiseSuppression')?.checked || true
  };
  
  localStorage.setItem('interviewSettings', JSON.stringify(settings));
  showToast('Interview settings saved successfully!', 'success');
}

/**
 * Load saved settings
 */
function loadSavedSettings() {
  const saved = localStorage.getItem('interviewSettings');
  if (!saved) return;
  
  try {
    const settings = JSON.parse(saved);
    
    if (settings.personality) {
      selectedPersonality = settings.personality;
    }
    
    // Restore other settings...
    
  } catch (e) {
    console.error('Error loading settings:', e);
  }
}

/**
 * Start interview from settings page
 */
function startInterviewFromSettings() {
  saveSettings();
  window.location.href = 'interview.html';
}

// ===================== CLEANUP =====================

window.addEventListener('beforeunload', () => {
  stopPreview();
  
  if (audioContext) {
    audioContext.close();
  }
});
