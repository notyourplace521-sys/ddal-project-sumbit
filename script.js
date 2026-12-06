/**
 * MANTHAN | FUTURISTIC HOLOGRAPHIC PORTFOLIO
 * Core Script: Canvas Holographic Particles, 3D Tilt, Scroll Spy, Form Validation
 * Performance: 60 FPS GPU-accelerated requestAnimationFrame loops & throttled listeners
 */

(function () {
  'use strict';

  /* ==========================================================================
     1. THEME TOGGLE WITH LOCALSTORAGE PERSISTENCE
     ========================================================================== */
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const STORAGE_KEY = 'manthan_hologram_theme';

  function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      // Default to futuristic deep charcoal/obsidian
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }

  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem(STORAGE_KEY, newTheme);
    
    // Trigger particle color update
    if (window.updateCanvasThemeColors) {
      window.updateCanvasThemeColors(newTheme);
    }
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', toggleTheme);
  }
  initTheme();

  /* ==========================================================================
     2. SCROLL PROGRESS BAR (THROTTLED VIA RAF)
     ========================================================================== */
  const progressBar = document.getElementById('scrollProgressBar');
  const mainHeader = document.getElementById('mainHeader');
  let tickingScroll = false;

  function updateScrollState() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
      progressBar.setAttribute('aria-valuenow', Math.round(progress));
    }

    if (mainHeader) {
      if (scrollTop > 40) {
        mainHeader.classList.add('header-scrolled');
      } else {
        mainHeader.classList.remove('header-scrolled');
      }
    }

    tickingScroll = false;
  }

  window.addEventListener('scroll', () => {
    if (!tickingScroll) {
      window.requestAnimationFrame(updateScrollState);
      tickingScroll = true;
    }
  }, { passive: true });

  /* ==========================================================================
     3. MOBILE NAVIGATION DRAWER
     ========================================================================== */
  const mobileToggleBtn = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  function openMobileMenu() {
    if (!mobileDrawer || !mobileToggleBtn) return;
    mobileDrawer.classList.add('active');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    mobileToggleBtn.classList.add('open');
    mobileToggleBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    if (!mobileDrawer || !mobileToggleBtn) return;
    mobileDrawer.classList.remove('active');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    mobileToggleBtn.classList.remove('open');
    mobileToggleBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (mobileToggleBtn) {
    mobileToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = mobileDrawer.classList.contains('active');
      if (isOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  // Close when clicking any mobile navigation link
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMobileMenu();
    });
  });

  // Close when clicking outside of drawer
  document.addEventListener('click', (e) => {
    if (mobileDrawer && mobileDrawer.classList.contains('active')) {
      if (!mobileDrawer.contains(e.target) && !mobileToggleBtn.contains(e.target)) {
        closeMobileMenu();
      }
    }
  });

  /* ==========================================================================
     4. SCROLL SPY & ACTIVE NAVIGATION INDICATOR
     ========================================================================== */
  const sections = document.querySelectorAll('section[id]');
  const desktopLinks = document.querySelectorAll('.nav-link');

  function updateActiveNavSpy() {
    const scrollPos = (window.pageYOffset || document.documentElement.scrollTop) + 160;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        desktopLinks.forEach(link => {
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });

        mobileLinks.forEach(link => {
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', () => {
    updateActiveNavSpy();
  }, { passive: true });

  /* ==========================================================================
     5. INTERACTIVE 60FPS HOLOGRAPHIC CANVAS PARTICLES & GRID
     ========================================================================== */
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = window.devicePixelRatio || 1;
    let animationFrameId;

    // Palette particles colors
    let particleColor = 'rgba(255, 179, 198, ';
    let lineColor = 'rgba(251, 111, 146, ';

    window.updateCanvasThemeColors = function (theme) {
      if (theme === 'light') {
        particleColor = 'rgba(251, 111, 146, ';
        lineColor = 'rgba(255, 143, 171, ';
      } else {
        particleColor = 'rgba(255, 179, 198, ';
        lineColor = 'rgba(251, 111, 146, ';
      }
    };

    const initialTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    window.updateCanvasThemeColors(initialTheme);

    // Mouse coordinates with smooth damping
    const mouse = {
      x: null,
      y: null,
      targetX: null,
      targetY: null,
      radius: 140
    };

    let particles = [];
    const PARTICLE_COUNT = 55;
    const MAX_DISTANCE = 125;

    class Particle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.7;
        this.vy = (Math.random() - 0.5) * 0.7;
        this.size = Math.random() * 2.2 + 1;
        this.baseAlpha = Math.random() * 0.45 + 0.35;
        this.alpha = this.baseAlpha;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        // Bounce at boundaries
        if (this.x < 0 || this.x > width) this.vx = -this.vx;
        if (this.y < 0 || this.y > height) this.vy = -this.vy;

        // Interactive mouse repulsion/gravitation
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < mouse.radius) {
            const force = (1 - dist / mouse.radius) * 1.5;
            this.x -= (dx / dist) * force;
            this.y -= (dy / dist) * force;
            this.alpha = Math.min(1, this.baseAlpha + 0.4);
          } else {
            this.alpha = this.baseAlpha;
          }
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `${particleColor}${this.alpha})`;
        ctx.shadowColor = '#fb6f92';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    function resizeCanvas() {
      dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      // Re-initialize particles
      particles = [];
      const count = width < 768 ? Math.floor(PARTICLE_COUNT * 0.6) : PARTICLE_COUNT;
      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    }

    window.addEventListener('resize', debounce(resizeCanvas, 150));
    resizeCanvas();

    // Throttled mouse move with smooth lerp
    window.addEventListener('mousemove', (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
      mouse.targetX = null;
      mouse.targetY = null;
      mouse.x = null;
      mouse.y = null;
    });

    function renderLoop() {
      // Smoothly interpolate mouse position for fluid 60fps reaction
      if (mouse.targetX !== null && mouse.targetY !== null) {
        if (mouse.x === null) {
          mouse.x = mouse.targetX;
          mouse.y = mouse.targetY;
        } else {
          mouse.x += (mouse.targetX - mouse.x) * 0.1;
          mouse.y += (mouse.targetY - mouse.y) * 0.1;
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Draw particle interconnects
      const len = particles.length;
      for (let i = 0; i < len; i++) {
        const p1 = particles[i];
        p1.update();
        p1.draw();

        for (let j = i + 1; j < len; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < MAX_DISTANCE) {
            const lineAlpha = (1 - dist / MAX_DISTANCE) * 0.28;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `${lineColor}${lineAlpha})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    }

    renderLoop();
  }

  /* ==========================================================================
     6. TYPEWRITER EFFECT FOR HERO SUBTITLE
     ========================================================================== */
  const typingElement = document.getElementById('typingText');
  if (typingElement) {
    const phrases = [
      "AI & Data Science Engineer in the Making",
      "Mastering Algorithms & Data Structures in C++",
      "Training Predictive ML Models in Python",
      "B.Tech CS Undergrad @ JECRC University"
    ];

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 70;

    function typeWriterStep() {
      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        typingElement.textContent = currentPhrase.substring(0, charIndex - 1);
        charIndex--;
        typingSpeed = 35;
      } else {
        typingElement.textContent = currentPhrase.substring(0, charIndex + 1);
        charIndex++;
        typingSpeed = 75;
      }

      if (!isDeleting && charIndex === currentPhrase.length) {
        // Pause at the end of word
        typingSpeed = 2200;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typingSpeed = 500;
      }

      setTimeout(typeWriterStep, typingSpeed);
    }

    typeWriterStep();
  }

  /* ==========================================================================
     7. 3D HOVER-TILT ENGINE FOR PROJECT CARDS (60 FPS RAF)
     ========================================================================== */
  const tiltCards = document.querySelectorAll('[data-tilt]');

  tiltCards.forEach(card => {
    let rafId = null;

    card.addEventListener('mousemove', (e) => {
      if (rafId) cancelAnimationFrame(rafId);

      rafId = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const cardX = e.clientX - rect.left;
        const cardY = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const deltaX = (cardX - centerX) / centerX;
        const deltaY = (cardY - centerY) / centerY;

        // Max rotation degrees
        const tiltX = -deltaY * 9;
        const tiltY = deltaX * 9;

        card.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-5px)`;
      });
    });

    card.addEventListener('mouseleave', () => {
      if (rafId) cancelAnimationFrame(rafId);
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });

  /* ==========================================================================
     8. SCROLL REVEAL & ANIMATED SKILL METERS VIA INTERSECTION OBSERVER
     ========================================================================== */
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  const skillBars = document.querySelectorAll('.skill-bar-fill');
  let skillBarsAnimated = false;

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.12
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        
        // If this is the skills section or contains skill bars, animate them
        if (!skillBarsAnimated && (entry.target.id === 'skills' || entry.target.querySelector('.skill-bar-fill'))) {
          animateSkillBars();
          skillBarsAnimated = true;
        }

        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealElements.forEach(el => revealObserver.observe(el));

  function animateSkillBars() {
    skillBars.forEach(bar => {
      const targetWidth = bar.style.getPropertyValue('--target-width') || '80%';
      bar.style.width = targetWidth;
    });
  }

  // Backup trigger if skills are already in view upon refresh
  setTimeout(() => {
    const skillsSec = document.getElementById('skills');
    if (skillsSec) {
      const rect = skillsSec.getBoundingClientRect();
      if (rect.top < window.innerHeight && !skillBarsAnimated) {
        animateSkillBars();
        skillBarsAnimated = true;
      }
    }
  }, 400);

  /* ==========================================================================
     9. CONTACT FORM VALIDATION & TRANSMISSION DISPATCH
     ========================================================================== */
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('submitFormBtn');

  if (contactForm) {
    const nameInput = document.getElementById('senderName');
    const emailInput = document.getElementById('senderEmail');
    const messageInput = document.getElementById('senderMessage');

    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const messageError = document.getElementById('messageError');

    // Email regex pattern
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function validateField(input, errorElement, condition, message) {
      if (!condition) {
        input.classList.add('invalid');
        if (errorElement) errorElement.textContent = message;
        return false;
      } else {
        input.classList.remove('invalid');
        if (errorElement) errorElement.textContent = '';
        return true;
      }
    }

    // Live validation on blur & input
    if (nameInput) {
      nameInput.addEventListener('input', () => {
        validateField(nameInput, nameError, nameInput.value.trim().length >= 2, 'Please specify your name (minimum 2 characters).');
      });
    }

    if (emailInput) {
      emailInput.addEventListener('input', () => {
        validateField(emailInput, emailError, emailPattern.test(emailInput.value.trim()), 'Please enter a valid transmission email (name@domain.com).');
      });
    }

    if (messageInput) {
      messageInput.addEventListener('input', () => {
        validateField(messageInput, messageError, messageInput.value.trim().length >= 10, 'Message payload must contain at least 10 characters.');
      });
    }

    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      // Run full form validation
      const isNameValid = validateField(nameInput, nameError, nameInput.value.trim().length >= 2, 'Please enter your name.');
      const isEmailValid = validateField(emailInput, emailError, emailPattern.test(emailInput.value.trim()), 'Please enter a valid email address.');
      const isMessageValid = validateField(messageInput, messageError, messageInput.value.trim().length >= 10, 'Message payload must be at least 10 characters.');

      if (!isNameValid || !isEmailValid || !isMessageValid) {
        showFeedback('Please correct the highlighted fields before dispatching transmission.', 'error');
        return;
      }

      // Prepare UI state for transmission
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span class="btn-text">
          <span>ENCRYPTING &amp; DISPATCHING...</span>
        </span>
      `;

      const formEndpoint = contactForm.getAttribute('action') || '';
      const isPlaceholder = formEndpoint.includes('YOUR_FORMSPREE_ID');

      if (isPlaceholder) {
        // Simulated high-fidelity demonstration mode
        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;
          showFeedback(
            '✓ TRANSMISSION RECEIVED! Neural uplink validated. (Note: To route real emails to your inbox, replace "YOUR_FORMSPREE_ID" in index.html with your free Formspree key.)',
            'success'
          );
          contactForm.reset();
        }, 1200);
      } else {
        // Real submission to Formspree endpoint
        try {
          const formData = new FormData(contactForm);
          const response = await fetch(formEndpoint, {
            method: 'POST',
            body: formData,
            headers: {
              'Accept': 'application/json'
            }
          });

          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;

          if (response.ok) {
            showFeedback('✓ TRANSMISSION SUCCESSFUL! Your message has been logged in Manthan\'s terminal.', 'success');
            contactForm.reset();
          } else {
            const data = await response.json();
            const errMsg = data.errors ? data.errors.map(err => err.message).join(', ') : 'Transmission rejected by gateway.';
            showFeedback(`⚠️ ERROR: ${errMsg}`, 'error');
          }
        } catch (err) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;
          showFeedback('⚠️ UPLINK TIMEOUT: Network connection failed. Please try again or email directly.', 'error');
        }
      }
    });

    function showFeedback(text, type) {
      if (!formFeedback) return;
      formFeedback.textContent = text;
      formFeedback.className = `form-feedback-banner visible ${type}`;
      
      // Auto-hide after 8 seconds
      setTimeout(() => {
        formFeedback.classList.remove('visible');
      }, 8000);
    }
  }

  /* ==========================================================================
     10. UTILITY: DEBOUNCE FUNCTION
     ========================================================================== */
  function debounce(func, wait) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  console.log(
    '%c [MANTHAN // AI & DS] %c Holographic Terminal Active - 60FPS Initialized ',
    'background: #fb6f92; color: #fff; font-weight: bold; padding: 4px 8px; border-radius: 4px;',
    'background: #09080e; color: #ff8fab; padding: 4px 8px;'
  );

})();
