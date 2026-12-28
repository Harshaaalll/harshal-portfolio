import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { siteFiles } from './src/lib/siteFiles.js'

// Adds robots.txt, sitemap.xml and llms.txt to the build, plus version.txt (the commit this build came
// from), which scripts/smoke.mjs reads to know that an update is live.
const commit = () => {
  try {
    return process.env.VERCEL_GIT_COMMIT_SHA || execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim()
  } catch {
    return 'unknown'
  }
}

const writeSiteFiles = {
  name: 'site-files',
  apply: 'build',
  generateBundle() {
    const files = { ...siteFiles, 'version.txt': `${commit()}\n` }
    for (const [fileName, source] of Object.entries(files)) this.emitFile({ type: 'asset', fileName, source })
  },
}

export default defineConfig({
  plugins: [react(), writeSiteFiles],
  test: { environment: 'node', include: ['src/**/*.test.{js,jsx}'] },
})
