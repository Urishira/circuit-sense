// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      // Where the waitlist form POSTs { email, lang, source }. Set NUXT_PUBLIC_WAITLIST_ENDPOINT at build time.
      waitlistEndpoint: '',
    },
  },
  app: {
    head: {
      title: 'Circuit Sense — electronics, interactively',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#0c0d0f', media: '(prefers-color-scheme: dark)' },
        { name: 'theme-color', content: '#e4e3df', media: '(prefers-color-scheme: light)' },
        {
          name: 'description',
          content: 'Circuit Sense is an interactive electronics course on its way. Join the waitlist.',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400..800&family=JetBrains+Mono:ital,wght@0,400;0,500;0,700;0,800;1,400&family=Unbounded:wght@200..900&display=swap',
        },
      ],
      script: [
        {
          // Apply the saved theme before first paint to avoid a flash.
          innerHTML:
            "try{var t=localStorage.getItem('cs-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}",
          tagPosition: 'head',
        },
      ],
    },
  },
})
