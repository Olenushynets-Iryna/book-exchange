import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'cypress';
import codeCoverageTask from '@cypress/code-coverage/task';
import process from 'node:process';

const serverDir = fileURLToPath(new URL('../server', import.meta.url));

export default defineConfig({
  component: {
    specPattern: 'src/**/*.cy.{js,jsx}',
    devServer: {
      framework: 'react',
      bundler: 'vite',
    },
    setupNodeEvents(on, config) {
      codeCoverageTask(on, config);
      return config;
    },
  },

  e2e: {
    baseUrl: 'http://localhost:5173',
    specPattern: 'cypress/e2e/**/*.cy.js',
    setupNodeEvents(on) {
      on('task', {
        'db:reset'() {
          execSync('node seed.js', {
            cwd: serverDir,
            env: {
              ...process.env,
              DB_NAME: 'book_exchange_test',
              SEED_FILE: 'test-data.json',
            },
            stdio: 'inherit',
          });
          return null;
        },
      });
    },
  },
});
