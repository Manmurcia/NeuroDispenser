import { defineConfig, type Plugin } from 'vite'
import path from 'path'
import { fileURLToPath } from 'url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

const __filename: string = fileURLToPath(import.meta.url)
const __dirname: string = path.dirname(__filename)

interface FigmaAssetResolverPlugin extends Plugin {
  name: string
  resolveId?: (id: string) => string | null | undefined | Promise<string | null | undefined>
}

function figmaAssetResolver(): FigmaAssetResolverPlugin {
  return {
    name: 'figma-asset-resolver',
    async resolveId(id: string) {
      if (id.startsWith('figma:asset/')) {
        const filename: string = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
      return null
    },
  }
}

export default defineConfig({
  plugins: [
    figmaAssetResolver(),
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
