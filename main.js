// ================= HERO CANVAS SEQUENCE =================
const canvas = document.getElementById('hero-canvas');
const context = canvas.getContext('2d', { alpha: false });
const heroSection = document.getElementById('hero-section');

const frameCount = 300;
const images = [];
const currentFrame = (index) => (
  `ezgif-529e92646998fcd2-png-split/ezgif-frame-${index.toString().padStart(3, '0')}.png`
);

let watchState = { frame: 1, targetFrame: 1 };
let lastDrawnFrame = -1;
let imagesLoaded = 0;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  if (images[Math.round(watchState.frame)]) {
    lastDrawnFrame = -1;
    renderFrame(Math.round(watchState.frame));
  }
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function preloadImages() {
  for (let i = 1; i <= frameCount; i++) {
    const img = new Image();
    if (i <= 30) {
      img.src = currentFrame(i);
    } else {
      setTimeout(() => img.src = currentFrame(i), i * 4);
    }
    img.onload = () => {
      images[i] = img;
      imagesLoaded++;
      if (i === 1) renderFrame(1);
    };
  }
}

function renderFrame(index) {
  if (index === lastDrawnFrame) return;
  const img = images[index];
  if (!img) return;

  const canvasRatio = canvas.width / canvas.height;
  const imgRatio = img.width / img.height;
  let renderWidth = canvas.width;
  let renderHeight = canvas.height;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasRatio > imgRatio) {
    renderHeight = canvas.width / imgRatio;
    offsetY = (canvas.height - renderHeight) / 2;
  } else {
    renderWidth = canvas.height * imgRatio;
    offsetX = (canvas.width - renderWidth) / 2;
  }

  context.drawImage(img, offsetX, offsetY, renderWidth, renderHeight);
  lastDrawnFrame = index;
}

function loop() {
  watchState.frame += (watchState.targetFrame - watchState.frame) * 0.08;
  renderFrame(Math.round(watchState.frame));
  requestAnimationFrame(loop);
}

preloadImages();
requestAnimationFrame(loop);

// ================= SCROLL LOGIC =================
const nav = document.querySelector('.glass-nav');

window.addEventListener('scroll', () => {
  // 1. Navigation styling
  if (window.scrollY > 50) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }

  // 2. Hero Canvas Scrubbing (Only within the hero container)
  const heroRect = heroSection.getBoundingClientRect();
  const heroTop = heroRect.top; // Negative when scrolling past start
  
  // Total scrollable distance for the hero is the container height minus viewport height
  const scrollableDistance = heroRect.height - window.innerHeight;
  
  // Calculate fraction clamped between 0 and 1
  let scrollFraction = -heroTop / scrollableDistance;
  scrollFraction = Math.max(0, Math.min(scrollFraction, 1));

  let target = Math.ceil(scrollFraction * frameCount);
  target = Math.max(1, Math.min(target, frameCount));
  
  watchState.targetFrame = target;
}, { passive: true });

// ================= INTERSECTION OBSERVER REVEALS =================
const observerOptions = {
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px"
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
      
      // Trigger counter animation if it's a stat item
      const counters = entry.target.querySelectorAll('.counter');
      counters.forEach(counter => {
        if (!counter.classList.contains('counted')) {
          animateCounter(counter);
          counter.classList.add('counted');
        }
      });
      
      // Stop observing once revealed so it doesn't replay when scrolling back up
      // Keeping it active is also fine, but uncomment below to run once
      // observer.unobserve(entry.target); 
    }
  });
}, observerOptions);

document.querySelectorAll('.reveal-up, .reveal-fade').forEach(el => {
  observer.observe(el);
});

// ================= COUNTER ANIMATION =================
function animateCounter(counterElement) {
  const target = +counterElement.getAttribute('data-target');
  const duration = 2000; // 2 seconds
  const stepTime = Math.abs(Math.floor(duration / 50)); // Frame duration
  let current = 0;
  
  const timer = setInterval(() => {
    current += target / 50;
    if (current >= target) {
      counterElement.innerText = target.toLocaleString();
      clearInterval(timer);
    } else {
      counterElement.innerText = Math.ceil(current).toLocaleString();
    }
  }, stepTime);
}

// ================= MAGNETIC CURSOR INTERACTION =================
const magneticElements = document.querySelectorAll('.magnetic-element');

magneticElements.forEach(element => {
  element.addEventListener('mousemove', (e) => {
    const rect = element.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within the element
    const y = e.clientY - rect.top;  // y position within the element
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Calculate distance from center (-1 to 1)
    const distanceX = (x - centerX) / centerX;
    const distanceY = (y - centerY) / centerY;
    
    // Apply transform (move slightly in direction of cursor)
    const maxMove = 15; // Max movement in pixels
    element.style.transform = `translate(${distanceX * maxMove}px, ${distanceY * maxMove}px) scale(1.02)`;
  });

  element.addEventListener('mouseleave', () => {
    // Reset transform smoothly
    element.style.transform = `translate(0px, 0px) scale(1)`;
  });
});
