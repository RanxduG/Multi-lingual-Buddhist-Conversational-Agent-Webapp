/**
 * Format a UTC timestamp into a human-readable relative string.
 */
export function formatTimestamp(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Truncate text to maxLength characters, appending "…" if needed.
 */
export function truncateText(text, maxLength) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

/**
 * Cubic-bezier ease-out easing function for JS animations.
 * t is a value from 0 to 1.
 */
export function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Animate a numeric value over `duration` ms using requestAnimationFrame.
 * Calls `onUpdate(value)` each frame; calls `onComplete()` when done.
 */
export function animateValue(from, to, duration, onUpdate, onComplete) {
  const startTime = performance.now();

  function frame(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOut(progress);
    const current = from + (to - from) * easedProgress;
    onUpdate(current);
    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      if (onComplete) onComplete();
    }
  }

  requestAnimationFrame(frame);
}
