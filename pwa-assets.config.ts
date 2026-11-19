import {
  defineConfig,
  minimal2023Preset as preset,
} from '@vite-pwa/assets-generator/config'

// Run `npm run icons` after changing public/icon.svg; the generated files are committed.
const NIGHT = '#1c2240'

export default defineConfig({
  preset: {
    ...preset,
    maskable: { ...preset.maskable, resizeOptions: { background: NIGHT } },
    apple: { ...preset.apple, resizeOptions: { background: NIGHT } },
  },
  images: ['public/icon.svg'],
})
