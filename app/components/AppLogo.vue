<template>
  <!-- An electron orbiting a resistor zig-zag: the course in one mark -->
  <svg class="logo" viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill="var(--ink)" />
    <ellipse cx="20" cy="20" rx="15" ry="6.5" fill="none" stroke="var(--paper)" stroke-opacity="0.35" stroke-width="1.2" transform="rotate(-28 20 20)" />
    <path d="M9 21h4l2-5 3.4 10 3.4-10 3.4 10 2-5h3.8" fill="none" stroke="var(--paper)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
    <g class="orbit">
      <circle cx="33" cy="13.2" r="2.8" fill="var(--accent)" />
    </g>
  </svg>
</template>

<style scoped>
.logo {
  flex: none;
}
.orbit {
  transform-origin: 20px 20px;
  transition: transform 0.9s var(--ease-spring);
}
.logo:hover .orbit,
a:hover > .logo .orbit {
  transform: rotate(200deg);
}
</style>
