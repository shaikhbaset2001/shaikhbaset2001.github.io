import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import matter from 'gray-matter';
import { load as loadYaml } from 'js-yaml';

const VIRTUAL_MODULE_ID = 'virtual:site-content';
const RESOLVED_VIRTUAL_MODULE_ID = '\0' + VIRTUAL_MODULE_ID;

function readYamlSafe(filePath: string): Record<string, unknown> {
  try {
    if (!fs.existsSync(filePath)) return {};
    const raw = fs.readFileSync(filePath, 'utf-8');
    return (loadYaml(raw) as Record<string, unknown>) ?? {};
  } catch {
    return {};
  }
}

function readMarkdownSafe(filePath: string): { data: Record<string, unknown>; content: string } {
  try {
    if (!fs.existsSync(filePath)) return { data: {}, content: '' };
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = matter(raw);
    return {
      data: (parsed.data as Record<string, unknown>) ?? {},
      content: parsed.content?.trim() ?? '',
    };
  } catch {
    return { data: {}, content: '' };
  }
}

function hugoContentPlugin(): Plugin {
  const rootDir = process.cwd();
  const watchedDirs = [
    path.resolve(rootDir, 'config'),
    path.resolve(rootDir, 'content'),
  ];

  return {
    name: 'hugo-content-loader',
    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_MODULE_ID;
      }
      return null;
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_MODULE_ID) return null;

      const hugoConfig = readYamlSafe(path.resolve(rootDir, 'config/_default/hugo.yaml'));
      const paramsConfig = readYamlSafe(path.resolve(rootDir, 'config/_default/params.yaml'));
      const menusConfig = readYamlSafe(path.resolve(rootDir, 'config/_default/menus.yaml'));
      const homePage = readMarkdownSafe(path.resolve(rootDir, 'content/_index.md'));
      const authorPage = readMarkdownSafe(path.resolve(rootDir, 'content/authors/admin/_index.md'));

      const payload = {
        hugo: hugoConfig,
        params: paramsConfig,
        menus: menusConfig,
        home: homePage,
        author: authorPage,
      };

      return `export default ${JSON.stringify(payload)};`;
    },
    configureServer(server) {
      for (const dir of watchedDirs) {
        if (fs.existsSync(dir)) {
          server.watcher.add(dir);
        }
      }
      server.watcher.on('change', (file) => {
        if (watchedDirs.some((dir) => file.startsWith(dir))) {
          const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_MODULE_ID);
          if (mod) {
            server.moduleGraph.invalidateModule(mod);
          }
          server.ws.send({ type: 'full-reload' });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), hugoContentPlugin()],
  publicDir: 'static',
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
