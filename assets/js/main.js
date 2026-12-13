document.addEventListener('DOMContentLoaded', () => {
  // --- Theme Management ---
  const themeToggleBtn = document.getElementById('theme-toggle');
  
  const getPreferredTheme = () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme;
    return 'light'; // Default to light theme
  };

  const setTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  };

  // Initialize Theme
  const currentTheme = getPreferredTheme();
  setTheme(currentTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const activeTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
      setTheme(newTheme);
    });
  }

  // --- Mobile Menu ---
  const mobileToggle = document.getElementById('mobile-toggle');
  const navLinks = document.getElementById('nav-links');

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      mobileToggle.classList.toggle('active');
    });

    // Close menu when clicking links
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        mobileToggle.classList.remove('active');
      });
    });
  }

  // --- Scroll Spy & Nav Highlight ---
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a');

  const scrollSpy = () => {
    const scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 100;
      const sectionId = current.getAttribute('id');
      const targetNavLink = document.querySelector(`.nav-links a[href*=${sectionId}]`);

      if (targetNavLink) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navItems.forEach(item => item.classList.remove('active'));
          targetNavLink.classList.add('active');
        } else {
          targetNavLink.classList.remove('active');
        }
      }
    });
  };
  
  if (sections.length > 0) {
    window.addEventListener('scroll', scrollSpy);
  }

  // --- Intersection Observer for Skill Bars & Animations ---
  const skillProgressBars = document.querySelectorAll('.skill-progress');
  if (skillProgressBars.length > 0) {
    const skillObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const progress = bar.getAttribute('data-progress');
          bar.style.width = `${progress}%`;
          observer.unobserve(bar);
        }
      });
    }, { threshold: 0.1 });

    skillProgressBars.forEach(bar => skillObserver.observe(bar));
  }

  // Fade-in animations for section components
  const animateElements = document.querySelectorAll('.timeline-content, .pillar-card, .highlight-card');
  if (animateElements.length > 0) {
    // Add base CSS styling inline for simplicity, or it's handled via classes
    animateElements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    });

    const animationObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = entry.target;
          target.style.opacity = '1';
          target.style.transform = 'translateY(0)';
          observer.unobserve(target);
        }
      });
    }, { threshold: 0.1 });

    animateElements.forEach(el => animationObserver.observe(el));
  }

  // --- Publications Filtering & Search ---
  const searchInput = document.getElementById('pub-search');
  const filterTabs = document.querySelectorAll('.filter-tab');
  const pubCards = document.querySelectorAll('.pub-card');

  const filterPublications = () => {
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const activeFilter = document.querySelector('.filter-tab.active')?.getAttribute('data-filter') || 'default';

    pubCards.forEach(card => {
      const title = card.querySelector('.pub-title')?.textContent.toLowerCase() || '';
      const authors = card.querySelector('.pub-authors')?.textContent.toLowerCase() || '';
      const journal = (card.querySelector('.pub-journal-badge') || card.querySelector('.pub-journal'))?.textContent.toLowerCase() || '';
      const category = card.getAttribute('data-category');

      const matchesSearch = title.includes(query) || authors.includes(query) || journal.includes(query);
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'default' && (category === 'published' || category === 'submitted')) ||
        category === activeFilter;

      if (matchesSearch && matchesFilter) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  };

  if (pubCards.length > 0) {
    filterPublications();
  }

  if (searchInput) {
    searchInput.addEventListener('input', filterPublications);
  }

  if (filterTabs.length > 0) {
    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        filterPublications();
      });
    });
  }

  // --- Work Experience (sidvash.com style accordion) ---
  window.weToggleItem = function(card) {
    const isExpanded = card.classList.toggle('is-expanded');
    card.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
    const parentItem = card.closest('.we-item');
    if (parentItem) {
      parentItem.classList.toggle('expanded', isExpanded);
    }
  };

  // Keyboard accessibility for experience cards
  document.querySelectorAll('.we-card').forEach(card => {
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.weToggleItem(card);
      }
    });
  });

  // --- Copy Citation / BibTeX functionality ---
  window.copyCitation = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Citation copied to clipboard!');
    }).catch(err => {
      console.error('Error copying citation:', err);
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed'; // Avoid scrolling
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showToast('Citation copied to clipboard!');
      } catch (e) {
        showToast('Failed to copy. Please select and copy manually.');
      }
      document.body.removeChild(textarea);
    });
  };

  const showToast = (message) => {
    let toast = document.getElementById('toast-notification');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast-notification';
      toast.className = 'toast-notification';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  };
});
