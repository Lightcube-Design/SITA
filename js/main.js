// Preloader
const preloader = document.getElementById('preloader');
const minDisplay = new Promise(resolve => setTimeout(resolve, 1400));
const pageReady = new Promise(resolve => {
  if (document.readyState === 'complete') resolve();
  else window.addEventListener('load', resolve);
});
Promise.all([minDisplay, pageReady]).then(() => {
  preloader.classList.add('done');
  document.body.classList.remove('is-loading');
  setTimeout(() => preloader.remove(), 700);
});

// Year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// Sticky navbar shrink
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  document.getElementById('toTop').classList.toggle('show', window.scrollY > 600);
});

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => navLinks.classList.remove('open'))
);

// Nav dropdowns (Sindhiyat / Forum / Contact)
const navDropdownItems = document.querySelectorAll('.nav-item.has-dropdown');
navDropdownItems.forEach(item => {
  const toggle = item.querySelector('.nav-drop-toggle');
  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = item.classList.contains('open');
    navDropdownItems.forEach(other => {
      if (other !== item) other.classList.remove('open');
    });
    item.classList.toggle('open', !isOpen);
  });
});
document.addEventListener('click', () => {
  navDropdownItems.forEach(item => item.classList.remove('open'));
});
navLinks.querySelectorAll('.nav-dropdown a').forEach(a =>
  a.addEventListener('click', () => {
    navDropdownItems.forEach(item => item.classList.remove('open'));
    navLinks.classList.remove('open');
  })
);

// Active link highlight on scroll
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - 140;
    if (window.scrollY >= top) current = sec.id;
  });
  navAnchors.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
  });
  navDropdownItems.forEach(item => {
    const hasActiveChild = item.querySelector('.nav-dropdown a.active');
    item.querySelector('.nav-drop-toggle').classList.toggle('active', !!hasActiveChild);
  });
});

// Back to top
document.getElementById('toTop').addEventListener('click', () =>
  window.scrollTo({ top: 0, behavior: 'smooth' })
);

// Scroll reveal
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
revealEls.forEach(el => io.observe(el));

// Animated counters
const counters = document.querySelectorAll('.stat-num[data-count]');
const counterIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.dataset.count, 10);
    const duration = 1400;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target).toLocaleString('en-IN');
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    counterIO.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach(el => counterIO.observe(el));

// Culture video / reel gallery
const videoModal = document.getElementById('videoModal');
const videoModalBody = document.getElementById('videoModalBody');
let igEmbedScriptLoaded = false;

function openVideoModal(html) {
  videoModalBody.innerHTML = html;
  videoModal.classList.add('open');
  videoModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}

function closeVideoModal() {
  videoModal.classList.remove('open');
  videoModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  videoModalBody.innerHTML = '';
}

document.querySelectorAll('.video-tile[data-video-src]').forEach(tile => {
  tile.addEventListener('click', () => {
    const src = tile.dataset.videoSrc;
    openVideoModal(`<video src="${src}" controls autoplay playsinline></video>`);
  });
});

document.querySelectorAll('.video-tile[data-reel-url]').forEach(tile => {
  tile.addEventListener('click', () => {
    const url = tile.dataset.reelUrl;
    openVideoModal(`<blockquote class="instagram-media" data-instgrm-permalink="${url}" data-instgrm-version="14" style="margin:0;"></blockquote>`);
    if (window.instgrm && window.instgrm.Embeds) {
      window.instgrm.Embeds.process();
    } else if (!igEmbedScriptLoaded) {
      igEmbedScriptLoaded = true;
      const script = document.createElement('script');
      script.src = 'https://www.instagram.com/embed.js';
      script.async = true;
      document.body.appendChild(script);
    }
  });
});

videoModal.querySelectorAll('[data-modal-close]').forEach(el =>
  el.addEventListener('click', closeVideoModal)
);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && videoModal.classList.contains('open')) closeVideoModal();
});
