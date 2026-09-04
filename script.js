(() => {
  'use strict';

  const nav = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const cursorGlow = document.getElementById('cursorGlow');
  const scrollProgress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const likeBtn = document.getElementById('likeBtn');
  const likeCountEl = document.getElementById('likeCount');
  const reveals = document.querySelectorAll('.reveal');
  const counters = document.querySelectorAll('.stat-card__number');
  const mobileLinks = document.querySelectorAll('.mobile-menu__link');
  const projectCounter = document.getElementById('projectsCount') || document.querySelector('[data-stat="projects"]');

  /* --- CUBIC-BEZIER SMOOTH SCROLL ANIMATION --- */
  let activeScrollAnimation = null;

  const smoothScrollTo = (targetPosition, duration = 800) => {
    if (activeScrollAnimation) {
      cancelAnimationFrame(activeScrollAnimation);
    }

    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    if (Math.abs(distance) < 2) return;

    // Adapt duration to distance with reasonable bounds (550ms - 1000ms)
    const animDuration = Math.min(Math.max(Math.abs(distance) * 0.65, 550), 1000);
    let startTime = null;

    // easeInOutCubic curve for a luxurious, silky deceleration
    const easeInOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const step = (currentTime) => {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / animDuration, 1);
      const ease = easeInOutCubic(progress);

      window.scrollTo(0, startPosition + distance * ease);

      if (timeElapsed < animDuration) {
        activeScrollAnimation = requestAnimationFrame(step);
      } else {
        activeScrollAnimation = null;
      }
    };

    activeScrollAnimation = requestAnimationFrame(step);
  };

  const scrollToElement = (targetEl) => {
    if (!targetEl) return;
    const navHeight = nav ? nav.offsetHeight : 72;
    const elementTop = targetEl.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = Math.max(0, elementTop - navHeight + 8);
    smoothScrollTo(offsetPosition);
  };

  // Smooth scroll handler for all internal anchor links (#)
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') {
        e.preventDefault();
        smoothScrollTo(0);
        return;
      }
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        scrollToElement(target);
      }
    });
  });

  /* --- BACK TO TOP BUTTON --- */
  if (backToTop) {
    backToTop.addEventListener('click', (e) => {
      e.preventDefault();
      smoothScrollTo(0);
    });
  }

  /* --- SCROLL & PROGRESS LISTENER --- */
  const onScroll = () => {
    const scrollY = window.pageYOffset;

    // Toggle scrolled style on nav
    nav.classList.toggle('nav--scrolled', scrollY > 50);

    // Update scroll progress bar
    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      scrollProgress.style.width = Math.min(Math.max(progress, 0), 100) + '%';
    }

    // Toggle Back-To-Top button
    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 400);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --- GLOBAL LIKE BUTTON TRACKER --- */
  if (likeBtn && likeCountEl) {
    const API_NAMESPACE = 'deepakkumar-portfolio-2026';
    const API_KEY = 'likes';
    const API_URL = `https://api.counterapi.dev/v1/${API_NAMESPACE}/${API_KEY}`;
    const LOCAL_KEY = 'deepak_portfolio_has_liked';

    let currentLikes = parseInt(localStorage.getItem('deepak_portfolio_likes_cache') || '12', 10);
    const hasLiked = localStorage.getItem(LOCAL_KEY) === 'true';

    likeCountEl.textContent = currentLikes;
    if (hasLiked) {
      likeBtn.classList.add('liked');
      likeBtn.setAttribute('title', 'You liked this portfolio!');
    }

    // Fetch live global count from serverless cloud counter
    fetch(API_URL)
      .then(res => {
        if (!res.ok) throw new Error('API offline/error');
        return res.json();
      })
      .then(data => {
        if (typeof data.count === 'number') {
          currentLikes = data.count;
          likeCountEl.textContent = currentLikes;
          localStorage.setItem('deepak_portfolio_likes_cache', currentLikes);
        }
      })
      .catch(() => {
        likeCountEl.textContent = currentLikes;
      });

    // Particle burst animation
    const spawnHeartParticle = (x, y) => {
      const particle = document.createElement('span');
      particle.className = 'floating-heart-particle';
      particle.textContent = '❤️';
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      particle.style.setProperty('--rot', `${(Math.random() - 0.5) * 40}deg`);
      document.body.appendChild(particle);
      setTimeout(() => particle.remove(), 1000);
    };

    likeBtn.addEventListener('click', (e) => {
      const isAlreadyLiked = localStorage.getItem(LOCAL_KEY) === 'true';
      const rect = likeBtn.getBoundingClientRect();
      const clickX = e.clientX || rect.left + rect.width / 2;
      const clickY = e.clientY || rect.top;

      if (!isAlreadyLiked) {
        // Optimistic UI increment
        currentLikes += 1;
        likeCountEl.textContent = currentLikes;
        likeBtn.classList.add('liked');
        likeBtn.setAttribute('title', 'You liked this portfolio!');
        localStorage.setItem(LOCAL_KEY, 'true');
        localStorage.setItem('deepak_portfolio_likes_cache', currentLikes);

        // Burst particles
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            spawnHeartParticle(clickX + (Math.random() - 0.5) * 20, clickY + (Math.random() - 0.5) * 10);
          }, i * 120);
        }

        // Send increment to Cloud API
        fetch(`${API_URL}/up`)
          .then(res => res.json())
          .then(data => {
            if (typeof data.count === 'number') {
              currentLikes = data.count;
              likeCountEl.textContent = currentLikes;
              localStorage.setItem('deepak_portfolio_likes_cache', currentLikes);
            }
          })
          .catch(() => {
            // Keep optimistic count
          });
      } else {
        // Pop feedback when already liked
        spawnHeartParticle(clickX, clickY);
      }
    });
  }

  /* --- MOBILE MENU --- */
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('active');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  /* --- REVEAL ON SCROLL --- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );
  reveals.forEach(el => revealObserver.observe(el));

  /* --- DYNAMIC PROJECTS COUNT LOGIC --- */
  const getBuiltProjectsCount = () => {
    const builtCards = document.querySelectorAll(
      '#projects .project-card:not(.project-card--upcoming), .projects__grid > :not(.project-card--upcoming):not(.projects__note)'
    );
    return new Set(builtCards).size;
  };

  let countersAnimated = false;

  const updateProjectsCount = () => {
    if (!projectCounter) return;
    const count = getBuiltProjectsCount();
    projectCounter.dataset.target = count;
    if (countersAnimated) {
      projectCounter.textContent = count;
    } else {
      projectCounter.textContent = '0';
    }
  };

  updateProjectsCount();

  const projectsSection = document.getElementById('projects') || document.querySelector('.projects__grid');
  if (projectsSection) {
    const projectObserver = new MutationObserver(() => {
      updateProjectsCount();
    });
    projectObserver.observe(projectsSection, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    });
  }

  /* --- COUNTER ANIMATION --- */
  const animateCounters = () => {
    if (countersAnimated) return;
    countersAnimated = true;
    updateProjectsCount();

    counters.forEach(counter => {
      const target = parseInt(counter.dataset.target, 10);
      if (isNaN(target)) return;
      if (target === 0) {
        counter.textContent = '0';
        return;
      }
      const duration = 1800;
      const startTime = performance.now();
      const easeOutQuart = t => 1 - Math.pow(1 - t, 4);
      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        counter.textContent = Math.round(easeOutQuart(progress) * target);
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };

  const statsSection = document.querySelector('.about__stats');
  if (statsSection) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          animateCounters();
          statsObserver.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    statsObserver.observe(statsSection);
  }

  /* --- CURSOR GLOW (desktop) --- */
  if (!('ontouchstart' in window) && cursorGlow) {
    let mouseX = 0, mouseY = 0, glowX = 0, glowY = 0;
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      cursorGlow.style.opacity = '1';
    });
    document.addEventListener('mouseleave', () => { cursorGlow.style.opacity = '0'; });
    const updateGlow = () => {
      glowX += (mouseX - glowX) * 0.12;
      glowY += (mouseY - glowY) * 0.12;
      cursorGlow.style.left = glowX + 'px';
      cursorGlow.style.top = glowY + 'px';
      requestAnimationFrame(updateGlow);
    };
    requestAnimationFrame(updateGlow);
  }

  /* --- ACTIVE NAV LINK OBSERVER --- */
  const sections = document.querySelectorAll('.section, .hero');
  const navLinks = document.querySelectorAll('.nav__link');
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            link.classList.toggle('nav__link--active', link.getAttribute('href') === '#' + id);
          });
        }
      });
    },
    { threshold: 0.3, rootMargin: '-20% 0px -60% 0px' }
  );
  sections.forEach(sec => sectionObserver.observe(sec));

  /* --- CODE & CONTENT PROTECTION --- */
  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  document.addEventListener('keydown', (e) => {
    if (
      e.key === 'F12' ||
      (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) ||
      (e.ctrlKey && e.key.toLowerCase() === 'u')
    ) {
      e.preventDefault();
      return false;
    }
  });
})();
