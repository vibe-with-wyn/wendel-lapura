export function updateCardSpotlight(e, { mirrored = false, accent = null, radius = 340 } = {}) {
  if (e.pointerType === 'touch') return;
  const card = e.currentTarget;
  const glow = card.querySelector('[data-card-glow]');
  if (!glow) return;
  const rect = card.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const rawX = (e.clientX - rect.left) / rect.width;
  const py = (e.clientY - rect.top) / rect.height;
  const px = mirrored ? 1 - rawX : rawX;
  const x = (px * 100).toFixed(1);
  const y = (py * 100).toFixed(1);

  if (accent) {
    glow.style.background = `radial-gradient(${radius}px circle at ${x}% ${y}%, color-mix(in srgb, ${accent} 26%, transparent), color-mix(in srgb, ${accent} 10%, transparent) 38%, transparent 68%)`;
  } else {
    glow.style.background = `radial-gradient(${radius}px circle at ${x}% ${y}%, var(--card-glow-strong), var(--card-glow-soft) 36%, transparent 66%)`;
  }
}
