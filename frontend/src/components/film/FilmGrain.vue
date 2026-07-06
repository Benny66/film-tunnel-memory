<script setup lang="ts">
</script>

<template>
  <svg class="sr-only" aria-hidden="true">
    <filter id="film-grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" result="noise" />
      <feColorMatrix type="saturate" values="0" in="noise" result="mono" />
    </filter>
  </svg>
  <div class="film-grain-overlay" />
</template>

<style scoped>
.sr-only {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}

.film-grain-overlay {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 5;
  opacity: 0.08;
  mix-blend-mode: overlay;
  filter: url(#film-grain);
  animation: grain-shift 0.5s steps(4) infinite;
}

/* Disable expensive SVG filter on mobile for performance */
@media (max-width: 768px) {
  .film-grain-overlay {
    filter: none;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    background-size: 200px 200px;
    opacity: 0.05;
  }
}

@media (prefers-reduced-motion: reduce) {
  .film-grain-overlay {
    animation: none;
  }
}

@keyframes grain-shift {
  0% { transform: translate(0, 0); }
  25% { transform: translate(-2%, -3%); }
  50% { transform: translate(3%, 1%); }
  75% { transform: translate(-1%, 2%); }
  100% { transform: translate(2%, -1%); }
}
</style>
