// DSA Coach: local app over the repo's course/ and progress.json.
const fontFace = (family: string, file: string) =>
  `@font-face{font-family:'${family}';src:url('/fonts/${file}') format('woff2');font-weight:300 800;font-display:swap}`

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  ssr: true,
  css: ['~/assets/main.css'],
  modules: ['motion-v/nuxt'],
  app: {
    head: {
      title: 'DSA Coach',
      htmlAttrs: { lang: 'en' },
      meta: [{ name: 'color-scheme', content: 'dark' }],
      link: [
        { rel: 'preload', href: '/fonts/space-grotesk.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'preload', href: '/fonts/jetbrains-mono.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
      ],
      style: [{ innerHTML: fontFace('Space Grotesk', 'space-grotesk.woff2') + fontFace('JetBrains Mono', 'jetbrains-mono.woff2') }],
    },
  },
  devServer: { port: 3417 },
  vite: { optimizeDeps: { include: ['gsap'] } },
  typescript: { tsConfig: { compilerOptions: { allowImportingTsExtensions: true } } },
})
