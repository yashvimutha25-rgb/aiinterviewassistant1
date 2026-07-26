/* =========================================================
   PrepStack - AI AVATAR SYSTEM
   Animated SVG avatars with voice matching
   ========================================================= */

const AVATARS = {
  man: {
    id: 'man',
    label: 'Man',
    voice: { pitch: 0.9, rate: 0.95, name: 'Google UK English Male' },
    color: '#6366F1',
    svg: function(speaking) {
      return `<svg width="120" height="120" viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="58" fill="url(#manGrad)" stroke="#6366F1" stroke-width="2"/>
        <circle cx="60" cy="48" r="18" fill="#fff" opacity="0.9"/>
        <circle cx="52" cy="44" r="2.5" fill="#333"/>
        <circle cx="68" cy="44" r="2.5" fill="#333"/>
        <path d="M50 55 Q60 62 70 55" stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/>
        <rect x="44" y="68" width="32" height="24" rx="6" fill="#fff" opacity="0.85"/>
        ${speaking ? '<rect x="48" y="74" width="24" height="12" rx="6" fill="#6366F1" opacity="0.3"><animate attributeName="height" values="12;18;12" dur="0.5s" repeatCount="indefinite"/><animate attributeName="y" values="74;68;74" dur="0.5s" repeatCount="indefinite"/></rect>' : ''}
        <defs>
          <radialGradient id="manGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#818CF8" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#6366F1" stop-opacity="0.1"/>
          </radialGradient>
        </defs>
      </svg>`;
    }
  },
  woman: {
    id: 'woman',
    label: 'Woman',
    voice: { pitch: 1.2, rate: 1.0, name: 'Google UK English Female' },
    color: '#EC4899',
    svg: function(speaking) {
      return `<svg width="120" height="120" viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="58" fill="url(#womanGrad)" stroke="#EC4899" stroke-width="2"/>
        <circle cx="60" cy="48" r="18" fill="#fff" opacity="0.9"/>
        <circle cx="52" cy="44" r="2.5" fill="#333"/>
        <circle cx="68" cy="44" r="2.5" fill="#333"/>
        <path d="M50 54 Q60 61 70 54" stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/>
        <ellipse cx="60" cy="62" rx="14" ry="3" fill="#EC4899" opacity="0.4"/>
        <rect x="44" y="68" width="32" height="22" rx="6" fill="#fff" opacity="0.85"/>
        ${speaking ? '<rect x="48" y="74" width="24" height="10" rx="5" fill="#EC4899" opacity="0.3"><animate attributeName="height" values="10;16;10" dur="0.5s" repeatCount="indefinite"/><animate attributeName="y" values="74;68;74" dur="0.5s" repeatCount="indefinite"/></rect>' : ''}
        <defs>
          <radialGradient id="womanGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#F472B6" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#EC4899" stop-opacity="0.1"/>
          </radialGradient>
        </defs>
      </svg>`;
    }
  },
  boy: {
    id: 'boy',
    label: 'Boy',
    voice: { pitch: 0.75, rate: 0.9, name: 'Google US English' },
    color: '#3B82F6',
    svg: function(speaking) {
      return `<svg width="120" height="120" viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="58" fill="url(#boyGrad)" stroke="#3B82F6" stroke-width="2"/>
        <circle cx="60" cy="50" r="16" fill="#fff" opacity="0.9"/>
        <circle cx="54" cy="47" r="2" fill="#333"/>
        <circle cx="66" cy="47" r="2" fill="#333"/>
        <path d="M53 55 Q60 60 67 55" stroke="#333" stroke-width="1.5" fill="none" stroke-linecap="round"/>
        <rect x="46" y="68" width="28" height="20" rx="5" fill="#fff" opacity="0.85"/>
        ${speaking ? '<rect x="50" y="74" width="20" height="8" rx="4" fill="#3B82F6" opacity="0.3"><animate attributeName="height" values="8;14;8" dur="0.5s" repeatCount="indefinite"/><animate attributeName="y" values="74;68;74" dur="0.5s" repeatCount="indefinite"/></rect>' : ''}
        <defs>
          <radialGradient id="boyGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#3B82F6" stop-opacity="0.1"/>
          </radialGradient>
        </defs>
      </svg>`;
    }
  },
  girl: {
    id: 'girl',
    label: 'Girl',
    voice: { pitch: 1.4, rate: 1.05, name: 'Google US English' },
    color: '#F59E0B',
    svg: function(speaking) {
      return `<svg width="120" height="120" viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="58" fill="url(#girlGrad)" stroke="#F59E0B" stroke-width="2"/>
        <circle cx="60" cy="50" r="16" fill="#fff" opacity="0.9"/>
        <circle cx="54" cy="47" r="2.5" fill="#333"/>
        <circle cx="66" cy="47" r="2.5" fill="#333"/>
        <path d="M53 54 Q60 59 67 54" stroke="#333" stroke-width="1.5" fill="none" stroke-linecap="round"/>
        <ellipse cx="60" cy="62" rx="12" ry="2.5" fill="#F59E0B" opacity="0.35"/>
        <rect x="46" y="68" width="28" height="20" rx="5" fill="#fff" opacity="0.85"/>
        ${speaking ? '<rect x="50" y="74" width="20" height="8" rx="4" fill="#F59E0B" opacity="0.3"><animate attributeName="height" values="8;14;8" dur="0.5s" repeatCount="indefinite"/><animate attributeName="y" values="74;68;74" dur="0.5s" repeatCount="indefinite"/></rect>' : ''}
        <defs>
          <radialGradient id="girlGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FBBF24" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#F59E0B" stop-opacity="0.1"/>
          </radialGradient>
        </defs>
      </svg>`;
    }
  }
};

/**
 * Get saved avatar preference or default
 * @returns {object}
 */
function getSavedAvatar() {
  const saved = localStorage.getItem('avatarPreference');
  if (saved && AVATARS[saved]) return AVATARS[saved];
  return AVATARS.man;
}

/**
 * Save avatar preference
 * @param {string} avatarId
 */
function saveAvatarPreference(avatarId) {
  localStorage.setItem('avatarPreference', avatarId);
}

/**
 * Get voice settings for the selected avatar
 * @param {string} avatarId
 * @returns {object}
 */
function getAvatarVoice(avatarId) {
  const avatar = AVATARS[avatarId] || AVATARS.man;
  return avatar.voice;
}

/**
 * Render avatar SVG
 * @param {string} avatarId
 * @param {boolean} speaking
 * @returns {string} SVG markup
 */
function renderAvatar(avatarId, speaking = false) {
  const avatar = AVATARS[avatarId] || AVATARS.man;
  return avatar.svg(speaking);
}

/**
 * Apply avatar to the AI panel element
 * @param {string} avatarId
 * @param {boolean} speaking
 */
function applyAvatarToPanel(avatarId, speaking = false) {
  const panel = document.getElementById('aiAvatar');
  if (panel) {
    panel.innerHTML = renderAvatar(avatarId, speaking);
  }
}

/**
 * Create avatar selection modal HTML
 * @returns {string}
 */
function getAvatarSelectionHTML() {
  let html = '<div class="avatar-grid">';
  Object.values(AVATARS).forEach(av => {
    html += `
      <button class="avatar-option" data-avatar="${av.id}" onclick="selectAvatar('${av.id}')" aria-label="Select ${av.label} avatar">
        ${av.svg(false)}
        <span class="avatar-label">${av.label}</span>
      </button>`;
  });
  html += '</div>';
  return html;
}

/**
 * Handle avatar selection from UI
 * @param {string} avatarId
 */
function selectAvatar(avatarId) {
  saveAvatarPreference(avatarId);
  applyAvatarToPanel(avatarId, false);
  
  // Update all avatar option styles
  document.querySelectorAll('.avatar-option').forEach(el => {
    el.classList.toggle('selected', el.dataset.avatar === avatarId);
  });
  
  showToast(`${AVATARS[avatarId]?.label || 'Avatar'} selected`, 'success');
}

// Export
window.AVATARS = AVATARS;
window.getSavedAvatar = getSavedAvatar;
window.saveAvatarPreference = saveAvatarPreference;
window.getAvatarVoice = getAvatarVoice;
window.renderAvatar = renderAvatar;
window.applyAvatarToPanel = applyAvatarToPanel;
window.getAvatarSelectionHTML = getAvatarSelectionHTML;
window.selectAvatar = selectAvatar;
