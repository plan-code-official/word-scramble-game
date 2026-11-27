import bgImg from './BG.webp';
import framePortrait from '../assets/frame-portrait.png';
import frameLandscape from '../assets/frame-landscape.png';
import badgeBG from '../assets/QuestionNumber.png';
import qCoin from '../assets/QuestionCoin.png';
import daddCoin from '../assets/daddcoin.webp';
import description from '../assets/description.png';
import startBtn from '../assets/start_transparent.png';
import exitBtn from '../assets/Exit1.png';
import celbrImg from '../Celebration/assets/celbr.png';
import resultsPanelEmpty from '../assets/results-panel-empty.png';
import goodImg from '../ResultsPanel/assets/good.png';
import retryImg from '../assets/retry.png';

const loadedUrls = new Set<string>();

function preloadImage(src?: string | null): Promise<void> {
  if (!src || loadedUrls.has(src)) return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      loadedUrls.add(src);
      resolve();
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

function scheduleIdle(cb: () => void, timeout = 2000): void {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    (window as unknown as { requestIdleCallback: (fn: () => void, opts?: { timeout: number }) => void })
      .requestIdleCallback(cb, { timeout });
  } else {
    setTimeout(cb, 300);
  }
}

let deferredScheduled = false;

export function preloadCoreAssets(): void {
  // Stage 1: Welcome & active gameplay frame
  const activeFrame =
    typeof window !== 'undefined' && window.innerWidth >= 768
      ? frameLandscape
      : framePortrait;

  [bgImg, badgeBG, qCoin, daddCoin, description, startBtn, exitBtn, activeFrame].forEach(
    (src) => void preloadImage(src)
  );

  // Stage 2: Defer Celebration & ResultsPanel assets to browser idle time
  if (!deferredScheduled) {
    deferredScheduled = true;
    scheduleIdle(() => {
      [celbrImg, resultsPanelEmpty, goodImg, retryImg].forEach((src) => void preloadImage(src));
    });
  }
}

export function preloadQuestionAssets(words: Array<{ imageUrl?: string | null }>): void {
  if (!Array.isArray(words) || words.length === 0) return;

  const extractUrl = (w: { imageUrl?: string | null }) =>
    w?.imageUrl && typeof w.imageUrl === 'string' ? w.imageUrl : null;

  // Immediately preload first 2 questions for instant gameplay start
  words.slice(0, 2).forEach((w) => {
    const url = extractUrl(w);
    if (url) void preloadImage(url);
  });

  // Defer remaining question images to idle time
  const rest = words.slice(2);
  if (rest.length > 0) {
    scheduleIdle(() => {
      rest.forEach((w) => {
        const url = extractUrl(w);
        if (url) void preloadImage(url);
      });
    }, 3000);
  }
}
