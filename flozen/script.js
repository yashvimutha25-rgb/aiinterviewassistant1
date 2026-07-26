/* ============================================================
   FLOZEN — Vanilla JavaScript Interactivity
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  // ==========================================================
  // 1. HEADER SCROLL EFFECT
  // ==========================================================
  const header = document.getElementById('header');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // ==========================================================
  // 2. MOBILE HAMBURGER MENU TOGGLE
  // ==========================================================
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  hamburger.addEventListener('click', function () {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close mobile menu on link click
  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // ==========================================================
  // 3. FAQ ACCORDION
  // ==========================================================
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(function (item) {
    const btn = item.querySelector('.faq-btn');

    btn.addEventListener('click', function () {
      const isExpanded = item.classList.contains('expanded');

      // Close all
      faqItems.forEach(function (other) {
        other.classList.remove('expanded');
        const toggle = other.querySelector('.faq-btn__toggle');
        if (toggle) toggle.textContent = '+';
        const answer = other.querySelector('.faq-answer');
        if (answer) answer.style.maxHeight = '0';
      });

      // Open clicked (if not already open)
      if (!isExpanded) {
        item.classList.add('expanded');
        const toggle = item.querySelector('.faq-btn__toggle');
        if (toggle) toggle.textContent = '−';
        const answer = item.querySelector('.faq-answer');
        if (answer) answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // ==========================================================
  // 4. SMOOTH SCROLL FOR ANCHOR LINKS
  // ==========================================================
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
});
