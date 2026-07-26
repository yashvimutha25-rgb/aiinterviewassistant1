/* =========================================================
   PrepStack - PROFILE MENU
   Three-dot dropdown menu with profile options
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  // Initialize profile menu on all pages
  initProfileMenu();
});

/**
 * Initialize profile menu
 */
function initProfileMenu() {
  const menuToggle = document.getElementById('profileMenuToggle');
  const profileMenu = document.getElementById('profileMenu');
  
  if (!menuToggle || !profileMenu) return;
  
  // Toggle menu on click
  menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    profileMenu.classList.toggle('show');
  });
  
  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!profileMenu.contains(e.target) && !menuToggle.contains(e.target)) {
      profileMenu.classList.remove('show');
    }
  });
  
  // Close menu on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      profileMenu.classList.remove('show');
    }
  });
  
  // Handle menu item clicks
  const menuItems = profileMenu.querySelectorAll('.menu-item');
  menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
      const href = item.getAttribute('data-href');
      if (href) {
        window.location.href = href;
      }
      profileMenu.classList.remove('show');
    });
  });
  
  // Logout button
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }
  
  // Theme toggle
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', (e) => {
      e.preventDefault();
      toggleTheme();
      profileMenu.classList.remove('show');
    });
  }
}

/**
 * Logout function
 */
function logout() {
  localStorage.removeItem('currentUserEmail');
  window.location.href = 'login.html';
}
