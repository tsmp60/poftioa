const REPOSITORY_URL = 'https://github.com/tsmp60/poftioa';

const animations = [
  {
    slug: 'glowing-lilies', title: 'glowing lilies', file: 'glowing_lilies.py',
    image: '/images/Glowing-Lilies.webp', video: '/videos/glowing_lilies.mp4',
    alt: 'Pink glowing lilies', tilt: 'card-lilies',
  },
  {
    slug: 'lily-bouquet', title: 'lily bouquet', file: 'lily_bouquet.py',
    image: '/images/Lily-Bouquet.webp', video: '/videos/lily_bouquet.mp4',
    alt: 'A bouquet of pink lilies', tilt: 'card-bouquet',
  },
  {
    slug: 'love-heart', title: 'love heart', file: 'love_heart.py',
    image: '/images/Love-Heart.webp', video: '/videos/love_heart.mp4',
    alt: 'A glowing heart made of words', tilt: 'card-heart',
  },
  {
    slug: 'tulip-bouquet', title: 'tulip bouquet', file: 'tulip_bouquet.py',
    image: '/images/Tulip-Bouquet.webp', video: '/videos/tulip_bouquet.mp4',
    alt: 'A pink tulip bouquet', tilt: 'card-tulip',
  },
];

const gallery = document.querySelector('#gallery-track');
const scrollbar = document.querySelector('#gallery-scroll');
const redirectToast = document.querySelector('#redirect-toast');
const redirectCountdown = document.querySelector('#redirect-countdown');
const githubMark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297C5.37.297 0 5.67 0 12.297c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.729.083-.729 1.205.084 1.84 1.236 1.84 1.236 1.07 1.835 2.807 1.304 3.492.997.108-.775.42-1.305.763-1.605-2.665-.304-5.466-1.333-5.466-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.323 3.3 1.23a11.5 11.5 0 0 1 6.006 0c2.292-1.553 3.297-1.23 3.297-1.23.655 1.652.243 2.873.12 3.176.77.84 1.236 1.91 1.236 3.221 0 4.61-2.805 5.625-5.475 5.922.43.37.823 1.096.823 2.21v3.285c0 .322.216.694.825.576C20.565 22.09 24 17.592 24 12.297 24 5.67 18.627.297 12 .297Z"/></svg>';

let activeCard = null;
let activationId = 0;
let redirectTimer = null;
let redirectInterval = null;

function createCard(animation) {
  const card = document.createElement('article');
  card.className = `animation-card ${animation.tilt}`;
  card.dataset.animation = animation.slug;
  card.innerHTML = `
    <div class="card-art">
      <img class="card-poster" src="${animation.image}" alt="${animation.alt}" draggable="false" />
      <video class="animation-video" muted loop playsinline preload="none" poster="${animation.image}" aria-label="${animation.title} animation"></video>
      <button class="animation-select" type="button" aria-label="Play ${animation.title}"></button>
      <div class="card-loading" aria-live="polite"><span class="loading-flower">✿</span><span class="loading-message">opening the animation...</span></div>
      <div class="card-error" role="status"><span class="error-message"></span><button class="card-retry" type="button">try again</button></div>
      <button class="card-stop" type="button" aria-label="Close ${animation.title}" title="Close animation"><span></span><span></span></button>
    </div>
    <div class="card-meta">
      <button class="card-name" type="button">${animation.title}</button>
      <button class="github-link card-code-link" type="button" aria-label="Get the code for ${animation.title}" hidden>${githubMark}<span>get the code</span></button>
    </div>`;

  const video = card.querySelector('.animation-video');
  video.addEventListener('playing', () => {
    if (activeCard !== card) return;
    card.classList.remove('is-loading', 'is-error');
    card.classList.add('is-playing');
  });
  video.addEventListener('waiting', () => {
    if (activeCard === card) card.classList.add('is-loading');
  });
  video.addEventListener('error', () => {
    if (activeCard !== card) return;
    card.classList.remove('is-loading');
    card.classList.add('is-error');
    card.querySelector('.error-message').textContent = 'This video could not be loaded. Check your connection and try again.';
  });

  card.querySelector('.animation-select').addEventListener('click', () => playAnimation(card, animation));
  card.querySelector('.card-name').addEventListener('click', () => playAnimation(card, animation));
  card.querySelector('.card-stop').addEventListener('click', () => stopAnimation(card));
  card.querySelector('.card-code-link').addEventListener('click', beginGitHubRedirect);
  card.querySelector('.card-retry').addEventListener('click', () => {
    stopAnimation(card);
    playAnimation(card, animation);
  });
  return card;
}

animations.forEach((animation) => gallery.append(createCard(animation)));

function updateScroll() {
  const max = gallery.scrollWidth - gallery.clientWidth;
  const percent = max > 0 ? gallery.scrollLeft / max : 0;
  scrollbar.value = String(Math.round(percent * 1000));
  scrollbar.style.setProperty('--progress', `${percent * 100}%`);
}

function resetCard(card) {
  const video = card.querySelector('.animation-video');
  video.pause();
  video.removeAttribute('src');
  video.load();
  card.classList.remove('is-active', 'is-loading', 'is-playing', 'is-error');
  card.querySelector('.card-code-link').hidden = true;
  card.querySelector('.error-message').textContent = '';
}

function stopAnimation(card) {
  if (!card) return;
  resetCard(card);
  if (activeCard === card) {
    activeCard = null;
    activationId += 1;
  }
  requestAnimationFrame(updateScroll);
}

async function playAnimation(card, animation) {
  if (activeCard === card) {
    stopAnimation(card);
    return;
  }
  if (activeCard) stopAnimation(activeCard);

  activeCard = card;
  const requestId = ++activationId;
  const video = card.querySelector('.animation-video');
  const codeButton = card.querySelector('.card-code-link');

  card.classList.add('is-active', 'is-loading');
  codeButton.hidden = false;
  requestAnimationFrame(updateScroll);

  try {
    video.src = animation.video;
    video.load();
    await video.play();
    if (requestId !== activationId || activeCard !== card) {
      video.pause();
      return;
    }
    card.classList.remove('is-loading', 'is-error');
    card.classList.add('is-playing');
  } catch (error) {
    if (requestId !== activationId || activeCard !== card) return;
    card.classList.remove('is-loading');
    card.classList.add('is-error');
    card.querySelector('.error-message').textContent = 'Could not play this video. Please try again.';
    console.error(`Unable to play ${animation.slug}:`, error);
  }
}

function beginGitHubRedirect() {
  window.clearTimeout(redirectTimer);
  window.clearInterval(redirectInterval);
  let seconds = 5;
  redirectCountdown.textContent = String(seconds);
  redirectToast.classList.add('is-visible');
  redirectToast.setAttribute('aria-hidden', 'false');

  redirectInterval = window.setInterval(() => {
    seconds -= 1;
    redirectCountdown.textContent = String(Math.max(seconds, 0));
    if (seconds <= 0) window.clearInterval(redirectInterval);
  }, 1000);

  redirectTimer = window.setTimeout(() => {
    window.location.assign(REPOSITORY_URL);
  }, 5000);
}

gallery.addEventListener('scroll', updateScroll, { passive: true });
scrollbar.addEventListener('input', () => {
  const max = gallery.scrollWidth - gallery.clientWidth;
  gallery.scrollTo({ left: max * (Number(scrollbar.value) / 1000), behavior: 'smooth' });
});
window.addEventListener('resize', updateScroll);
updateScroll();