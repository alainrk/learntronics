import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['tests/unit/*.test.js'], setupFiles: ['tests/fake-browser.js'] } },
      {
        test: {
          name: 'browser',
          include: ['tests/browser/*.test.js'],
          setupFiles: ['tests/fake-browser.js'],
          globalSetup: ['tests/browser/server.js'],
          testTimeout: 60_000,
          maxWorkers: 4,
          maxConcurrency: 12,
        },
      },
    ],
  },
})
