import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const BUILD_ID = Date.now().toString(36);

function stampPwaBuildArtifacts(buildId) {
  return {
    name: 'wendel-pwa-build-stamp',
    apply: 'build',
    closeBundle() {
      const outDir = path.resolve(process.cwd(), 'dist');
      const swPath = path.join(outDir, 'sw.js');
      if (fs.existsSync(swPath)) {
        const raw = fs.readFileSync(swPath, 'utf8');
        const stamped = raw.replace(/__WENDEL_BUILD_ID__/g, buildId);
        fs.writeFileSync(swPath, stamped, 'utf8');
      }

      const versionPath = path.join(outDir, 'version.json');
      fs.writeFileSync(
        versionPath,
        JSON.stringify({ buildId, builtAt: new Date().toISOString() }),
        'utf8'
      );
    },
  };
}

export default defineConfig({
  define: {
    __WENDEL_APP_BUILD_ID__: JSON.stringify(BUILD_ID),
  },
  plugins: [react(), tailwindcss(), stampPwaBuildArtifacts(BUILD_ID)],
});
