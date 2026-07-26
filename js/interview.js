/* =========================================================
   PrepStack - INTERVIEW ENGINE (Enhanced)
   Role selection, adaptive difficulty, follow-ups, 
   speech analysis, feedback reports, face detection
   ========================================================= */

// ===================== STATE =====================
let interviewState = {
  active: false,
  role: null,
  seniority: 'mid',
  type: 'mixed',
  difficulty: 'intermediate',
  questionCount: 5,
  questions: [],
  currentIndex: 0,
  answers: [],
  speechAnalyses: [],
  timer: null,
  seconds: 0,
  mediaStream: null,
  screenStream: null,
  isCameraOn: true,
  isMicOn: true,
  isSpeakerOn: true,
  isScreenSharing: false,
  customQuestions: [],
  faceDetectInterval: null,
  answerStartTime: null,
  currentQuestionStartTime: null
};

document.addEventListener('DOMContentLoaded', async function () {
  // Load roles and populate select
  await loadRoles();

  // Populate avatar grid
  populateAvatars();

  // Setup event listeners
  document.getElementById('startInterviewBtn')?.addEventListener('click', startInterview);
  document.getElementById('submitAnswerBtn')?.addEventListener('click', submitAnswer);
  document.getElementById('replayBtn')?.addEventListener('click', replayQuestion);
  document.getElementById('endEarlyBtn')?.addEventListener('click', endInterview);
  document.getElementById('endInterviewBtn')?.addEventListener('click', endInterview);
  document.getElementById('cameraToggleBtn')?.addEventListener('click', toggleCamera);
  document.getElementById('micToggleBtn')?.addEventListener('click', toggleMicrophone);
  document.getElementById('speakerToggleBtn')?.addEventListener('click', toggleSpeaker);
  document.getElementById('screenShareBtn')?.addEventListener('click', toggleScreenShare);
  document.getElementById('fullscreenBtn')?.addEventListener('click', toggleFullscreen);
  document.getElementById('listenBtn')?.addEventListener('click', toggleListening);
  document.getElementById('answerInput')?.addEventListener('input', handleAnswerInput);
  document.getElementById('downloadReportBtn')?.addEventListener('click', downloadReport);
  document.getElementById('newInterviewBtn')?.addEventListener('click', resetInterview);
  document.getElementById('loadCustomQuestionsBtn')?.addEventListener('click', loadCustomQuestions);
});

// ===================== LOAD ROLES =====================
async function loadRoles() {
  try {
    const res = await fetch('data/roles.json');
    const data = await res.json();
    const select = document.getElementById('roleSelect');
    if (!select) return;

    data.roles.forEach(role => {
      const opt = document.createElement('option');
      opt.value = role.id;
      opt.textContent = role.title;
      select.appendChild(opt);
    });

    window.rolesData = data.roles;
  } catch (e) {
    console.log('Could not load roles.json, using defaults');
  }
}

// ===================== POPULATE AVATARS =====================
function populateAvatars() {
  const grid = document.getElementById('avatarGrid');
  if (!grid) return;

  const saved = getSavedAvatar();
  grid.innerHTML = getAvatarSelectionHTML();
  
  // Mark saved as selected
  grid.querySelectorAll('.avatar-option').forEach(el => {
    if (el.dataset.avatar === saved.id) el.classList.add('selected');
  });
}

// ===================== START INTERVIEW =====================
async function startInterview() {
  const roleSelect = document.getElementById('roleSelect');
  if (!roleSelect.value) {
    showToast('Please select a job role first.', 'warning');
    return;
  }

  // Gather settings
  interviewState.role = roleSelect.value;
  interviewState.seniority = document.getElementById('senioritySelect').value;
  interviewState.type = document.getElementById('interviewType').value;
  interviewState.difficulty = document.getElementById('difficultySelect').value;
  interviewState.questionCount = parseInt(document.getElementById('questionCount').value);
  interviewState.active = true;
  interviewState.currentIndex = 0;
  interviewState.answers = [];
  interviewState.speechAnalyses = [];
  interviewState.seconds = 0;

  // Generate questions
  interviewState.questions = generateQuestions();

  // Hide setup, show interview sections
  document.getElementById('interviewSetup').style.display = 'none';
  document.getElementById('controlsBar').style.display = 'flex';
  document.getElementById('interviewRoom').style.display = 'grid';
  document.getElementById('transcriptSection').style.display = 'block';
  document.getElementById('chatSection').style.display = 'block';
  document.getElementById('feedbackReport').style.display = 'none';

  // Start timer
  startTimer();

  // Start webcam
  const userVideo = document.getElementById('userVideo');
  if (userVideo) {
    try {
      interviewState.mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' },
        audio: true
      });
      userVideo.srcObject = interviewState.mediaStream;
      await userVideo.play();
      const ph = document.getElementById('userVideoPlaceholder');
      if (ph) ph.style.display = 'none';
      
      // Start face detection
      startFaceDetection(userVideo);
    } catch (e) { console.log('Webcam not available:', e); }
  }

  // Apply avatar
  const savedAvatar = getSavedAvatar();
  applyAvatarToPanel(savedAvatar.id, false);

  // Enable input
  const input = document.getElementById('answerInput');
  if (input) { input.disabled = false; input.value = ''; }

  // Show first question
  askQuestion();

  showToast('Interview started! Good luck!', 'success');
}

// ===================== GENERATE QUESTIONS =====================
function generateQuestions() {
  let pool = [];

  // Use custom questions if available
  if (interviewState.customQuestions.length > 0) {
    pool = interviewState.customQuestions;
    interviewState.customQuestions = []; // Clear after use
  } else if (window.rolesData) {
    const role = window.rolesData.find(r => r.id === interviewState.role);
    if (role && role.default_questions) {
      pool = role.default_questions;
    }
  }

  // If no role questions found, use defaults
  if (pool.length === 0) {
    pool = [
      { difficulty: 'basic', type: 'technical', question: 'Tell me about yourself and your background.' },
      { difficulty: 'intermediate', type: 'behavioral', question: 'Describe a challenging project you worked on.' },
      { difficulty: 'advanced', type: 'technical', question: 'How would you design a scalable system for millions of users?' },
      { difficulty: 'basic', type: 'hr', question: 'Why are you interested in this position?' },
      { difficulty: 'intermediate', type: 'behavioral', question: 'Tell me about a time you resolved a conflict.' }
    ];
  }

  // Filter by interview type
  if (interviewState.type !== 'mixed') {
    pool = pool.filter(q => q.type === interviewState.type);
  }

  // Filter by difficulty (unless adaptive)
  if (interviewState.difficulty !== 'adaptive') {
    pool = pool.filter(q => q.difficulty === interviewState.difficulty);
  }

  // Shuffle and limit
  const shuffled = pool.sort(() => Math.random() - 0.5);
  const count = Math.min(interviewState.questionCount, shuffled.length);
  return shuffled.slice(0, count);
}

// ===================== ASK QUESTION =====================
function askQuestion(isFollowUp = false) {
  // Guard: ensure interview is still active
  if (!interviewState.active) {
    return;
  }
  
  if (interviewState.currentIndex >= interviewState.questions.length) {
    endInterview();
    return;
  }

  const q = interviewState.questions[interviewState.currentIndex];
  
  // Update UI
  document.getElementById('questionCounter').textContent = 
    `${interviewState.currentIndex + 1}/${interviewState.questions.length}`;
  document.getElementById('questionCounterText').textContent = 
    `Question ${interviewState.currentIndex + 1} of ${interviewState.questions.length}`;
  
  const progress = document.getElementById('interviewProgressBar');
  if (progress) {
    progress.style.width = ((interviewState.currentIndex / interviewState.questions.length) * 100) + '%';
  }

  // Difficulty badge
  const badge = document.getElementById('difficultyBadge');
  if (badge) {
    badge.textContent = q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1);
    badge.style.display = 'inline-block';
    badge.style.background = 
      q.difficulty === 'basic' ? 'rgba(16,185,129,0.1)' :
      q.difficulty === 'advanced' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)';
    badge.style.color = 
      q.difficulty === 'basic' ? '#059669' :
      q.difficulty === 'advanced' ? '#DC2626' : '#D97706';
  }

  // Add bot bubble
  const chatWindow = document.getElementById('chatWindow');
  if (chatWindow) {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble bot';
    bubble.textContent = q.question;
    chatWindow.appendChild(bubble);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  // Speak question
  updateAIStatus('speaking');
  const avatar = getSavedAvatar();
  applyAvatarToPanel(avatar.id, true);
  
  speakText(q.question, avatar.voice.rate, avatar.voice.pitch);
  
  setTimeout(() => {
    updateAIStatus('listening');
    applyAvatarToPanel(avatar.id, false);
  }, q.question.length * 60);

  // Record start time
  interviewState.currentQuestionStartTime = Date.now();

  // Enable submit button
  const submitBtn = document.getElementById('submitAnswerBtn');
  if (submitBtn) submitBtn.disabled = true;
  document.getElementById('replayBtn').disabled = false;
}

// ===================== SUBMIT ANSWER =====================
function submitAnswer() {
  const input = document.getElementById('answerInput');
  const answer = input.value.trim();
  if (!answer) {
    showToast('Please type or speak your answer.', 'warning');
    return;
  }

  processAnswer(answer);
  input.value = '';
  document.getElementById('submitAnswerBtn').disabled = true;
}

function processAnswer(answer) {
  const q = interviewState.questions[interviewState.currentIndex];

  // Add user bubble
  const chatWindow = document.getElementById('chatWindow');
  if (chatWindow) {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble user';
    bubble.textContent = answer;
    chatWindow.appendChild(bubble);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  // Calculate speech analysis
  const duration = Date.now() - (interviewState.currentQuestionStartTime || Date.now());
  const analysis = analyzeSpeech(answer, duration);
  interviewState.speechAnalyses.push(analysis);

  // Store answer
  interviewState.answers.push(answer);

  // Adaptive difficulty - adjust next question difficulty
  if (interviewState.difficulty === 'adaptive') {
    adjustDifficulty(analysis.clarity);
  }

  // Generate follow-up if appropriate
  const shouldFollowUp = generateFollowUp(answer, q);

  interviewState.currentIndex++;

  if (shouldFollowUp && interviewState.currentIndex < interviewState.questions.length) {
    setTimeout(() => askQuestion(true), 1500);
  } else {
    setTimeout(() => askQuestion(), 1500);
  }

  triggerAdaptiveDifficulty();
}

// ===================== ADAPTIVE DIFFICULTY =====================
function adjustDifficulty(lastScore) {
  const difficulties = ['basic', 'intermediate', 'advanced'];
  const currentDiff = interviewState.questions[interviewState.currentIndex]?.difficulty || 'intermediate';
  let idx = difficulties.indexOf(currentDiff);

  if (lastScore >= 75 && idx < 2) {
    idx++; // Increase difficulty
  } else if (lastScore < 40 && idx > 0) {
    idx--; // Decrease difficulty
  }

  // Update upcoming questions
  for (let i = interviewState.currentIndex; i < interviewState.questions.length; i++) {
    if (Math.random() < 0.6) { // 60% chance to adjust
      interviewState.questions[i].difficulty = difficulties[idx];
    }
  }
}

function triggerAdaptiveDifficulty() {
  // Simple heuristic for difficulty adjustment
  const recentAnalyses = interviewState.speechAnalyses.slice(-3);
  if (recentAnalyses.length < 2) return;

  const avgClarity = recentAnalyses.reduce((s, a) => s + a.clarity, 0) / recentAnalyses.length;
  
  // If adaptive mode, decide next question difficulty
  if (interviewState.difficulty === 'adaptive') {
    const nextIdx = interviewState.currentIndex;
    if (nextIdx < interviewState.questions.length) {
      if (avgClarity >= 75) {
        interviewState.questions[nextIdx].difficulty = 'advanced';
      } else if (avgClarity >= 50) {
        interviewState.questions[nextIdx].difficulty = 'intermediate';
      } else {
        interviewState.questions[nextIdx].difficulty = 'basic';
      }
    }
  }
}

// ===================== GENERATE FOLLOW-UP =====================
function generateFollowUp(answer, question) {
  if (!answer || answer.length < 20) return false;
  if (interviewState.currentIndex >= interviewState.questions.length - 1) return false;

  const wordCount = answer.split(/\s+/).length;
  const hasDetail = /because|for example|specifically|first|second|however|result|outcome/i.test(answer);

  // Generate a follow-up if answer is substantial
  if (wordCount > 30 && hasDetail && Math.random() < 0.4) {
    const followUp = {
      difficulty: question.difficulty,
      type: 'follow-up',
      question: `That's interesting. Can you elaborate on how that impacted the overall outcome? What would you do differently if you faced a similar situation again?`
    };
    interviewState.questions.splice(interviewState.currentIndex + 1, 0, followUp);
    return true;
  }
  return false;
}

// ===================== END INTERVIEW =====================
function endInterview() {
  if (!interviewState.active) return;

  interviewState.active = false;
  stopTimer();
  stopWebcam();
  stopSpeaking();
  stopFaceDetection();

  if (interviewState.screenStream) {
    interviewState.screenStream.getTracks().forEach(t => t.stop());
    interviewState.screenStream = null;
  }

  updateAIStatus('ready');

  // Generate report
  const report = generateReport({
    questions: interviewState.questions,
    answers: interviewState.answers,
    role: interviewState.role,
    difficulty: interviewState.difficulty,
    speechAnalyses: interviewState.speechAnalyses
  });

  // Save report to user data
  saveSessionToHistory(report);

  // Display report
  displayFeedbackReport(report);

  // Hide interview sections
  document.getElementById('controlsBar').style.display = 'none';
  document.getElementById('interviewRoom').style.display = 'none';
  document.getElementById('transcriptSection').style.display = 'none';
  document.getElementById('chatSection').style.display = 'none';
  document.getElementById('feedbackReport').style.display = 'block';

  showToast('Interview completed! View your feedback report.', 'success');
}

// ===================== DISPLAY FEEDBACK REPORT =====================
function displayFeedbackReport(report) {
  document.getElementById('reportScore').textContent = report.overallScore;
  document.getElementById('reportGrade').textContent = report.grade;
  document.getElementById('reportMeta').textContent = 
    `${report.role || 'General'} | ${report.answeredQuestions}/${report.totalQuestions} questions | ${new Date().toLocaleDateString()}`;
  document.getElementById('reportSummary').textContent = report.summary;

  // Category scores
  const catContainer = document.getElementById('categoryScores');
  catContainer.innerHTML = '';
  
  const colors = { communication: '#6366F1', technical: '#EC4899', confidence: '#F59E0B', structure: '#10B981' };
  const labels = { communication: 'Communication', technical: 'Technical Accuracy', confidence: 'Confidence & Pacing', structure: 'Structure (STAR)' };

  Object.entries(report.categories).forEach(([key, val]) => {
    const score = val.score || 0;
    const div = document.createElement('div');
    div.className = 'category-bar';
    div.innerHTML = `
      <span class="category-label">${labels[key] || key}</span>
      <div class="category-track"><div class="category-fill" style="width:${score}%;background:${colors[key] || 'var(--primary)'};"></div></div>
      <span class="category-score">${score}</span>
    `;
    catContainer.appendChild(div);
  });

  // Strengths
  const strengthsEl = document.getElementById('strengthsList');
  strengthsEl.innerHTML = '';
  (report.strengths || []).forEach(s => {
    const li = document.createElement('li');
    li.style.cssText = 'padding:8px 12px;margin-bottom:6px;background:rgba(16,185,129,0.06);border-radius:8px;font-size:13px;';
    li.innerHTML = `<span style="color:#059669;margin-right:6px;">\u2713</span> ${s}`;
    strengthsEl.appendChild(li);
  });

  // Improvements
  const improvementsEl = document.getElementById('improvementsList');
  improvementsEl.innerHTML = '';
  (report.improvements || []).forEach(s => {
    const li = document.createElement('li');
    li.style.cssText = 'padding:8px 12px;margin-bottom:6px;background:rgba(239,68,68,0.06);border-radius:8px;font-size:13px;';
    li.innerHTML = `<span style="color:#DC2626;margin-right:6px;">\u2191</span> ${s}`;
    improvementsEl.appendChild(li);
  });

  // Recommendations
  const recsEl = document.getElementById('recommendationsList');
  recsEl.innerHTML = '';
  (report.recommendations || []).forEach((r, i) => {
    const li = document.createElement('li');
    li.style.cssText = 'padding:8px 12px;margin-bottom:6px;background:var(--primary-light);border-radius:8px;font-size:13px;';
    li.textContent = `${i + 1}. ${r}`;
    recsEl.appendChild(li);
  });
}

// ===================== SAVE TO HISTORY =====================
function saveSessionToHistory(report) {
  const user = getCurrentUser();
  if (!user) return;

  if (!user.interviewHistory) user.interviewHistory = [];
  
  user.interviewHistory.push({
    id: report.id || Date.now().toString(),
    date: new Date().toISOString(),
    role: report.role || 'General',
    score: report.overallScore,
    grade: report.grade,
    totalQuestions: report.totalQuestions,
    answeredQuestions: report.answeredQuestions,
    report: report
  });

  // Update stats
  if (!user.interviewStats) {
    user.interviewStats = { totalSessions: 0, totalScore: 0, bestScore: 0, lastRole: '' };
  }
  user.interviewStats.totalSessions = user.interviewHistory.length;
  user.interviewStats.totalScore = user.interviewHistory.reduce((s, h) => s + h.score, 0);
  user.interviewStats.bestScore = Math.max(...user.interviewHistory.map(h => h.score));
  user.interviewStats.lastRole = report.role;

  saveUserData(user);
}

// ===================== DOWNLOAD PDF =====================
function downloadReport() {
  const reportEl = document.getElementById('feedbackReport');
  const score = document.getElementById('reportScore').textContent;
  const grade = document.getElementById('reportGrade').textContent;
  
  // Build report object from displayed data
  const report = {
    overallScore: parseInt(score),
    grade: grade,
    role: interviewState.role || 'General',
    difficulty: interviewState.difficulty,
    totalQuestions: interviewState.questions.length,
    answeredQuestions: interviewState.answers.length,
    summary: document.getElementById('reportSummary').textContent,
    strengths: [],
    improvements: [],
    recommendations: []
  };

  document.querySelectorAll('#strengthsList li').forEach(li => {
    report.strengths.push(li.textContent.replace('\u2713 ', ''));
  });
  document.querySelectorAll('#improvementsList li').forEach(li => {
    report.improvements.push(li.textContent.replace('\u2191 ', ''));
  });
  document.querySelectorAll('#recommendationsList li').forEach(li => {
    report.recommendations.push(li.textContent.replace(/^\d+\.\s*/, ''));
  });

  // Build transcript
  const transcript = interviewState.questions.map((q, i) => ({
    question: q.question,
    answer: interviewState.answers[i] || ''
  }));

  downloadPDF(report, transcript);
}

// ===================== LOAD CUSTOM QUESTIONS =====================
function loadCustomQuestions() {
  const saved = localStorage.getItem('customInterviewQuestions');
  if (!saved) {
    showToast('No custom questions found. Use Job Match Analyzer to generate them.', 'info');
    return;
  }

  try {
    const questions = JSON.parse(saved);
    if (questions.length > 0) {
      interviewState.customQuestions = questions;
      showToast(`Loaded ${questions.length} custom questions!`, 'success');
    }
  } catch (e) {
    showToast('Failed to load custom questions.', 'error');
  }
}

// ===================== FACE DETECTION =====================
function startFaceDetection(videoEl) {
  const indicator = document.getElementById('faceDetectionIndicator');
  if (!indicator) return;
  indicator.style.display = 'block';

  interviewState.faceDetectInterval = setInterval(() => {
    if (!videoEl.videoWidth) return;
    const status = document.getElementById('faceStatus');
    if (!status) return;

    // Simple heuristic: check if video is active and centered
    // This is a lightweight indicator, not precise face detection
    const hasTrack = interviewState.mediaStream?.getVideoTracks()?.[0]?.enabled;
    if (hasTrack) {
      status.textContent = 'Camera: Active';
      status.style.color = '#4ADE80';
    } else {
      status.textContent = 'Camera: Off';
      status.style.color = '#F87171';
    }
  }, 2000);
}

function stopFaceDetection() {
  if (interviewState.faceDetectInterval) {
    clearInterval(interviewState.faceDetectInterval);
    interviewState.faceDetectInterval = null;
  }
  const indicator = document.getElementById('faceDetectionIndicator');
  if (indicator) indicator.style.display = 'none';
}

// ===================== TIMER =====================
function startTimer() {
  interviewState.timer = setInterval(() => {
    interviewState.seconds++;
    const m = Math.floor(interviewState.seconds / 60).toString().padStart(2, '0');
    const s = (interviewState.seconds % 60).toString().padStart(2, '0');
    const el = document.getElementById('interviewTimer');
    if (el) el.textContent = `${m}:${s}`;
  }, 1000);
}

function stopTimer() {
  if (interviewState.timer) {
    clearInterval(interviewState.timer);
    interviewState.timer = null;
  }
}

// ===================== CONTROL HELPERS =====================
function toggleCamera() {
  const track = interviewState.mediaStream?.getVideoTracks()?.[0];
  if (track) {
    interviewState.isCameraOn = !interviewState.isCameraOn;
    track.enabled = interviewState.isCameraOn;
    const btn = document.getElementById('cameraToggleBtn');
    if (btn) {
      btn.style.background = interviewState.isCameraOn ? 'var(--bg-card)' : 'rgba(239,68,68,0.1)';
      btn.style.color = interviewState.isCameraOn ? 'var(--text)' : 'var(--danger)';
    }
  }
}

function toggleMicrophone() {
  const track = interviewState.mediaStream?.getAudioTracks()?.[0];
  if (track) {
    interviewState.isMicOn = !interviewState.isMicOn;
    track.enabled = interviewState.isMicOn;
    const btn = document.getElementById('micToggleBtn');
    if (btn) {
      btn.style.background = interviewState.isMicOn ? 'var(--bg-card)' : 'rgba(239,68,68,0.1)';
      btn.style.color = interviewState.isMicOn ? 'var(--text)' : 'var(--danger)';
    }
    showToast(interviewState.isMicOn ? 'Microphone enabled' : 'Microphone muted', 'info');
  }
}

function toggleSpeaker() {
  interviewState.isSpeakerOn = !interviewState.isSpeakerOn;
  if (!interviewState.isSpeakerOn) stopSpeaking();
  const btn = document.getElementById('speakerToggleBtn');
  if (btn) {
    btn.style.background = interviewState.isSpeakerOn ? 'var(--bg-card)' : 'rgba(239,68,68,0.1)';
    btn.style.color = interviewState.isSpeakerOn ? 'var(--text)' : 'var(--danger)';
  }
}

async function toggleScreenShare() {
  const indicator = document.getElementById('screenShareIndicator');
  if (interviewState.isScreenSharing) {
    if (interviewState.screenStream) {
      interviewState.screenStream.getTracks().forEach(t => t.stop());
      interviewState.screenStream = null;
    }
    interviewState.isScreenSharing = false;
    if (indicator) indicator.style.display = 'none';
  } else {
    try {
      interviewState.screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      interviewState.isScreenSharing = true;
      if (indicator) indicator.style.display = 'flex';
      interviewState.screenStream.getVideoTracks()[0].onended = () => {
        interviewState.isScreenSharing = false;
        if (indicator) indicator.style.display = 'none';
        interviewState.screenStream = null;
      };
    } catch (e) {
      showToast('Could not share screen.', 'error');
    }
  }
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen();
  }
}

function toggleListening() {
  const input = document.getElementById('answerInput');
  const transcript = document.getElementById('liveTranscript');
  const status = document.getElementById('transcriptionStatus');

  if (isListening) { stopListening(); return; }

  updateAIStatus('listening');
  if (status) status.textContent = 'Listening... Speak now...';

  startListening(
    (text, isFinal) => {
      if (transcript) transcript.textContent = text;
      if (isFinal && input) {
        input.value = text;
        document.getElementById('submitAnswerBtn').disabled = false;
        if (status) status.textContent = 'Got it! Click submit or speak more.';
      }
    },
    () => {
      updateAIStatus('ready');
      if (status) status.textContent = 'Click mic to begin...';
      if (transcript && !transcript.textContent.trim()) {
        transcript.innerHTML = '<em>Your speech will appear here in real-time...</em>';
      }
    }
  );
}

function replayQuestion() {
  const q = interviewState.questions[interviewState.currentIndex];
  if (q) {
    updateAIStatus('speaking');
    const avatar = getSavedAvatar();
    applyAvatarToPanel(avatar.id, true);
    speakText(q.question, avatar.voice.rate, avatar.voice.pitch);
    setTimeout(() => {
      updateAIStatus('listening');
      applyAvatarToPanel(avatar.id, false);
    }, q.question.length * 60);
  }
}

function handleAnswerInput() {
  const input = document.getElementById('answerInput');
  const btn = document.getElementById('submitAnswerBtn');
  if (btn) btn.disabled = !input.value.trim();
}

function updateAIStatus(status) {
  const text = document.getElementById('aiStatusText');
  const dot = document.getElementById('aiStatusDot');
  const indicator = document.getElementById('aiSpeakingIndicator');
  const icons = { ready: 'var(--success)', listening: 'var(--warning)', thinking: 'var(--primary)', speaking: 'var(--success)' };
  const labels = { ready: 'Ready', listening: 'Listening', thinking: 'Thinking', speaking: 'Speaking' };
  
  if (text) text.textContent = labels[status] || status;
  if (dot) dot.style.background = icons[status] || 'var(--success)';
  if (indicator) indicator.style.display = status === 'speaking' ? 'flex' : 'none';
}

function resetInterview() {
  interviewState = {
    active: false, role: null, seniority: 'mid', type: 'mixed',
    difficulty: 'intermediate', questionCount: 5, questions: [],
    currentIndex: 0, answers: [], speechAnalyses: [], timer: null,
    seconds: 0, mediaStream: null, screenStream: null,
    isCameraOn: true, isMicOn: true, isSpeakerOn: true,
    isScreenSharing: false, customQuestions: [], faceDetectInterval: null,
    answerStartTime: null, currentQuestionStartTime: null
  };

  document.getElementById('interviewSetup').style.display = 'block';
  document.getElementById('controlsBar').style.display = 'none';
  document.getElementById('interviewRoom').style.display = 'none';
  document.getElementById('transcriptSection').style.display = 'none';
  document.getElementById('chatSection').style.display = 'none';
  document.getElementById('feedbackReport').style.display = 'none';
  
  // Reset chat
  const chatWindow = document.getElementById('chatWindow');
  if (chatWindow) {
    chatWindow.innerHTML = `
      <div class="chat-bubble bot" style="padding:12px 18px;border-radius:18px;font-size:14px;max-width:80%;line-height:1.6;background:var(--primary-gradient-soft);color:var(--text);align-self:flex-start;border-bottom-left-radius:6px;">
        Welcome to PrepStack! Configure your interview settings above and click "Start Interview" to begin.
      </div>`;
  }

  document.getElementById('interviewTimer').textContent = '00:00';
  document.getElementById('questionCounter').textContent = '1/5';
  document.getElementById('questionCounterText').textContent = 'Question 1 of 5';
  document.getElementById('interviewProgressBar').style.width = '0%';
  document.getElementById('answerInput').value = '';
  document.getElementById('answerInput').disabled = true;
  document.getElementById('liveTranscript').innerHTML = '<em>Your speech will appear here in real-time...</em>';
}

// ===================== CLEANUP =====================
window.addEventListener('beforeunload', () => {
  stopTimer();
  stopWebcam();
  stopSpeaking();
  stopFaceDetection();
  if (interviewState.screenStream) {
    interviewState.screenStream.getTracks().forEach(t => t.stop());
  }
});
