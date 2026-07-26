/* =========================================================
   PrepStack - FORGOT PASSWORD (MODAL)
   Password reset flow with CAPTCHA verification
   No email OTPs - direct password update in localStorage
   ========================================================= */

// ===================== STATE =====================
let currentCaptchaAnswer = 0;
let resetEmail = '';

// ===================== CAPTCHA SYSTEM =====================

/**
 * Generate simple math CAPTCHA (addition/subtraction only)
 */
function generateCaptcha() {
  const num1 = Math.floor(Math.random() * 20) + 1;
  const num2 = Math.floor(Math.random() * 20) + 1;
  const operators = ['+', '-'];
  const operator = operators[Math.floor(Math.random() * operators.length)];

  // Ensure non-negative result for subtraction
  let a = num1, b = num2;
  if (operator === '-' && num1 < num2) {
    a = num2;
    b = num1;
  }

  // Calculate answer
  currentCaptchaAnswer = operator === '+' ? a + b : a - b;

  // Display question
  const questionEl = document.getElementById('resetCaptchaQuestion');
  if (questionEl) {
    questionEl.textContent = `${a} ${operator} ${b} = ?`;
  }

  // Clear previous answer
  const answerInput = document.getElementById('resetCaptchaAnswer');
  if (answerInput) {
    answerInput.value = '';
  }
}

/**
 * Verify CAPTCHA answer
 * @param {string} userAnswer
 * @returns {boolean}
 */
function verifyCaptcha(userAnswer) {
  return parseInt(userAnswer) === currentCaptchaAnswer;
}

// ===================== MODAL MANAGEMENT =====================

/**
 * Open the forgot password modal
 */
function openForgotPasswordModal() {
  const modal = document.getElementById('forgotPasswordModal');
  if (modal) {
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    generateCaptcha();
    showStep(1);
    updateContinueButton();
  }
}

/**
 * Close the forgot password modal
 */
function closeForgotPasswordModal() {
  const modal = document.getElementById('forgotPasswordModal');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
    // Clear form
    document.getElementById('resetEmail').value = '';
    document.getElementById('resetCaptchaAnswer').value = '';
    document.getElementById('resetNotRobot').checked = false;
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
    document.getElementById('resetErrorMsg').textContent = '';
    resetEmail = '';
  }
}

/**
 * Show a specific step in the modal
 * @param {number} step - Step number (1, 2, or 3)
 */
function showStep(step) {
  const steps = ['resetStep1', 'resetStep2', 'resetStep3'];
  steps.forEach((id, index) => {
    const el = document.getElementById(id);
    if (el) {
      el.style.display = (index + 1 === step) ? 'block' : 'none';
    }
  });
}

// ===================== STEP 1: EMAIL + CAPTCHA + CHECKBOX =====================

/**
 * Handle continue button click
 * Validates email, CAPTCHA, and "I'm not a robot" checkbox
 */
function handleContinue() {
  const email = document.getElementById('resetEmail').value.trim();
  const captchaAnswer = document.getElementById('resetCaptchaAnswer').value.trim();
  const notRobot = document.getElementById('resetNotRobot').checked;
  const errorMsg = document.getElementById('resetErrorMsg');

  // Clear messages
  if (errorMsg) errorMsg.textContent = '';

  // Validate email
  if (!email) {
    if (errorMsg) errorMsg.textContent = 'Please enter your email address.';
    showToast('Please enter your email address.', 'warning');
    return;
  }

  // Verify CAPTCHA
  if (!verifyCaptcha(captchaAnswer)) {
    if (errorMsg) errorMsg.textContent = 'Incorrect CAPTCHA answer. Please try again.';
    showToast('Incorrect CAPTCHA answer. Please try again.', 'error');
    generateCaptcha();
    return;
  }

  // Check "I'm not a robot" checkbox
  if (!notRobot) {
    if (errorMsg) errorMsg.textContent = 'Please verify you are not a robot.';
    showToast('Please verify you are not a robot.', 'warning');
    return;
  }

  // Check if user exists
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => u.email === email);

  if (!user) {
    if (errorMsg) errorMsg.textContent = 'No account found with this email address.';
    showToast('No account found with this email address.', 'error');
    return;
  }

  // Store email for later use
  resetEmail = email;

  // Show step 2 (password reset form)
  showStep(2);
}

// ===================== STEP 2: PASSWORD RESET =====================

/**
 * Validate password strength
 * Requires minimum 8 characters with at least one letter and one number
 * @param {string} password
 * @returns {object} - { valid: boolean, errors: string[] }
 */
function validatePasswordStrength(password) {
  const errors = [];

  if (password.length < 8) {
    errors.push('At least 8 characters');
  }
  if (!/[a-zA-Z]/.test(password)) {
    errors.push('At least one letter');
  }
  if (!/\d/.test(password)) {
    errors.push('At least one number');
  }

  return {
    valid: errors.length === 0,
    errors: errors
  };
}

/**
 * Update password strength meter in real-time
 */
function updatePasswordStrength() {
  const password = document.getElementById('newPassword').value;
  const strengthEl = document.getElementById('passwordStrength');
  if (!strengthEl) return;

  const result = validatePasswordStrength(password);

  let strengthClass = 'strength-weak';
  let strengthText = 'Weak';

  if (result.valid) {
    strengthClass = 'strength-strong';
    strengthText = 'Strong';
  } else if (password.length >= 6) {
    strengthClass = 'strength-medium';
    strengthText = 'Medium';
  }

  strengthEl.className = 'password-strength ' + strengthClass;
  strengthEl.innerHTML = `
    <div class="strength-bar">
      <div class="strength-fill"></div>
    </div>
    <div class="strength-text">${strengthText}</div>
  `;
}

/**
 * Handle password reset
 * Validates passwords match and meet strength requirements
 * Updates password directly in localStorage
 */
function handleResetPassword() {
  const newPassword = document.getElementById('newPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const errorMsg = document.getElementById('resetErrorMsg');

  // Clear messages
  if (errorMsg) errorMsg.textContent = '';

  // Validate passwords match
  if (newPassword !== confirmPassword) {
    if (errorMsg) errorMsg.textContent = 'Passwords do not match.';
    showToast('Passwords do not match.', 'error');
    return;
  }

  // Validate password strength
  const result = validatePasswordStrength(newPassword);
  if (!result.valid) {
    if (errorMsg) errorMsg.textContent = 'Password must be at least 8 characters with letters and numbers.';
    showToast('Password must be at least 8 characters with letters and numbers.', 'warning');
    return;
  }

  // Update password directly in localStorage
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const index = users.findIndex(u => u.email === resetEmail);

  if (index !== -1) {
    users[index].password = newPassword;
    localStorage.setItem('users', JSON.stringify(users));
  }

  showToast('Password reset successfully!', 'success');

  // Show step 3 (success message)
  showStep(3);

  // Auto-redirect to login after 2 seconds
  setTimeout(function () {
    closeForgotPasswordModal();
    window.location.href = 'login.html';
  }, 2000);
}

// ===================== CONTINUE BUTTON STATE =====================

/**
 * Update Continue button state based on form validity
 * Button is enabled only when email, CAPTCHA answer, and checkbox are all filled
 */
function updateContinueButton() {
  const email = document.getElementById('resetEmail')?.value.trim() || '';
  const captchaAnswer = document.getElementById('resetCaptchaAnswer')?.value.trim() || '';
  const notRobot = document.getElementById('resetNotRobot')?.checked || false;
  const continueBtn = document.getElementById('resetContinueBtn');

  if (continueBtn) {
    continueBtn.disabled = !(email && captchaAnswer && notRobot);
  }
}

// ===================== INITIALIZATION =====================

document.addEventListener('DOMContentLoaded', function () {
  // Set up "Forgot Password?" link to open modal
  const forgotLink = document.getElementById('forgotPasswordLink');
  if (forgotLink) {
    forgotLink.addEventListener('click', function (e) {
      e.preventDefault();
      openForgotPasswordModal();
    });
  }

  // Set up modal close button
  const closeBtn = document.getElementById('closeForgotModal');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeForgotPasswordModal);
  }

  // Close modal when clicking outside (on overlay)
  const modal = document.getElementById('forgotPasswordModal');
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeForgotPasswordModal();
      }
    });
  }

  // Close modal on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      const modal = document.getElementById('forgotPasswordModal');
      if (modal && modal.style.display === 'flex') {
        closeForgotPasswordModal();
      }
    }
  });

  // Set up Continue button
  const continueBtn = document.getElementById('resetContinueBtn');
  if (continueBtn) {
    continueBtn.addEventListener('click', handleContinue);
  }

  // Set up Refresh CAPTCHA button
  const refreshCaptchaBtn = document.getElementById('resetRefreshCaptcha');
  if (refreshCaptchaBtn) {
    refreshCaptchaBtn.addEventListener('click', generateCaptcha);
  }

  // Set up Reset Password button
  const resetPasswordBtn = document.getElementById('resetPasswordBtn');
  if (resetPasswordBtn) {
    resetPasswordBtn.addEventListener('click', handleResetPassword);
  }

  // Set up password strength monitoring
  const newPasswordInput = document.getElementById('newPassword');
  if (newPasswordInput) {
    newPasswordInput.addEventListener('input', updatePasswordStrength);
  }

  // Set up checkbox to update Continue button state
  const notRobotCheckbox = document.getElementById('resetNotRobot');
  if (notRobotCheckbox) {
    notRobotCheckbox.addEventListener('change', function () {
      updateContinueButton();
    });
  }

  // Set up CAPTCHA answer input to update Continue button state
  const captchaAnswerInput = document.getElementById('resetCaptchaAnswer');
  if (captchaAnswerInput) {
    captchaAnswerInput.addEventListener('input', function () {
      updateContinueButton();
    });
  }

  // Set up email input to update Continue button state
  const emailInput = document.getElementById('resetEmail');
  if (emailInput) {
    emailInput.addEventListener('input', function () {
      updateContinueButton();
    });
  }
});
