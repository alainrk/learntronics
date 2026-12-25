import { chromium } from 'playwright'
import { createServer } from 'vite'

/** Starts the app and one Chrome for all test files. */
export default async function setup(project) {
  const server = await createServer({ server: { port: 0 }, logLevel: 'error' })
  await server.listen()
  const chrome = await chromium.launchServer({ channel: 'chrome' })
  project.provide('url', `http://localhost:${server.httpServer.address().port}/`)
  project.provide('chrome', chrome.wsEndpoint())
  return async () => {
    await chrome.close()
    await server.close()
  }
}
