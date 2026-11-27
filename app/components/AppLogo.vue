<template>
  <!-- A tiny resistor-on-a-chip mark -->
  <svg class="logo" viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
    <rect x="4" y="5" width="32" height="32" rx="8" fill="var(--ink)" />
    <rect x="2" y="3" width="32" height="32" rx="8" fill="var(--pcb)" stroke="var(--ink)" stroke-width="2" />
    <path d="M6 19h5l2.5-6 4 12 4-12 4 12 2.5-6h2" fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="6" cy="19" r="2.4" fill="var(--amber)" stroke="var(--ink)" stroke-width="1.4" />
  </svg>
</template>

<style scoped>
.logo {
  flex: none;
  transition: transform 0.3s;
}
.logo:hover {
  transform: rotate(-6deg) scale(1.05);
}
</style>
