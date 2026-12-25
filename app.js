(() => {
  const region = document.getElementById('region');
  const notice = document.getElementById('notice');
  const title = document.getElementById('notice-title');
  const message = document.getElementById('notice-text');
  const config = window.CAMPAIGN_CONFIG || {};
  const names = { HK: '香港', TW: '台灣', MO: '澳門' };
  const localeRegion = (navigator.language || '').toUpperCase().split('-').pop();
  if (Object.prototype.hasOwnProperty.call(names, localeRegion)) region.value = localeRegion;

  const scene = document.querySelector('.hero-banner');
  scene.addEventListener('click', () => {
    document.getElementById('start').click();
  });
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');
  let sceneFrame = 0;
  function resetScene() {
    cancelAnimationFrame(sceneFrame);
    scene.style.setProperty('--tilt-x', '0deg');
    scene.style.setProperty('--tilt-y', '0deg');
    scene.style.setProperty('--light-x', '50%');
    scene.style.setProperty('--light-y', '50%');
    scene.classList.remove('scene-active');
  }
  scene.addEventListener('pointermove', (event) => {
    if (motion.matches || !finePointer.matches || event.pointerType === 'touch') return;
    const bounds = scene.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    cancelAnimationFrame(sceneFrame);
    sceneFrame = requestAnimationFrame(() => {
      scene.classList.add('scene-active');
      scene.style.setProperty('--tilt-x', `${(0.5 - y) * 9}deg`);
      scene.style.setProperty('--tilt-y', `${(x - 0.5) * 9}deg`);
      scene.style.setProperty('--light-x', `${x * 100}%`);
      scene.style.setProperty('--light-y', `${y * 100}%`);
    });
  });
  scene.addEventListener('pointerleave', resetScene);
  window.addEventListener('blur', resetScene);
  motion.addEventListener('change', resetScene);
  document.querySelectorAll('.repeat-start').forEach((button) => {
    button.addEventListener('click', () => document.getElementById('start').click());
  });

  const sticky = document.querySelector('.sticky-cta');
  const start = document.getElementById('start');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      sticky.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0;
    }, { threshold: 0 });
    observer.observe(start);
  }

  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightbox-image');
  document.querySelectorAll('.gallery-item').forEach((item) => {
    item.addEventListener('click', () => {
      const image = item.querySelector('img');
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
      lightbox.showModal();
    });
  });
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  function showNotice(heading, body) {
    title.textContent = heading;
    message.textContent = body;
    notice.showModal();
  }

  document.getElementById('start').addEventListener('click', () => {
    if (!/Windows/i.test(navigator.userAgent) || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) {
      showNotice('請使用 Windows 電腦', '此活動僅適用於 Windows PC。請在 Windows 電腦上開啟此頁面。');
      return;
    }
    const url = (config.regionUrls || {})[region.value] || config.defaultUrl;
    try {
      const destination = new URL(url);
      if (destination.protocol !== 'https:' && destination.protocol !== 'http:') throw new Error('Invalid URL');
      window.location.assign(destination.href);
    } catch (_) {
      showNotice('下載連結準備中', `${names[region.value]}的下載連結尚未設定，請稍後再回來查看。`);
    }
  });
})();
