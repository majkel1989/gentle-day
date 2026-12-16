import { readFile, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join, normalize, sep } from 'node:path'

// GitHub Pages serves the app under /gentle-day/ (D-19).
const BASE_PATH = '/gentle-day/'

const CONTENT_TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}

export interface TwoBuildServer {
  /** The app's address, such as http://127.0.0.1:51234/gentle-day/. */
  url: string
  /** Serves another build from now on, on the same origin, as a deploy does. */
  serve: (dir: string) => void
  close: () => Promise<void>
}

/** The file for a request path inside `root`, or undefined if it is outside the app. */
function fileFor(root: string, pathname: string): string | undefined {
  if (!pathname.startsWith(BASE_PATH)) return undefined
  const relative = decodeURIComponent(pathname.slice(BASE_PATH.length))
  const file = normalize(join(root, relative || 'index.html'))
  return file === root || file.startsWith(root + sep) ? file : undefined
}

/**
 * A small static server with no dependency: it serves one build under /gentle-day/ on a free
 * local port, then another after `serve`, because IndexedDB and the service worker belong to the
 * origin, as on the phone (D-25). Nothing is cached, so the service worker sees each switch.
 */
export async function startTwoBuildServer(
  firstDir: string,
): Promise<TwoBuildServer> {
  let root = normalize(firstDir)
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost')
    const file = fileFor(root, pathname)
    const send = async () => {
      if (!file || !(await stat(file)).isFile()) throw new Error('not found')
      const body = await readFile(file)
      response.writeHead(200, {
        'Content-Type':
          CONTENT_TYPES[extname(file)] ?? 'application/octet-stream',
        'Cache-Control': 'no-cache',
      })
      response.end(body)
    }
    send().catch(() => {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      response.end('Not found')
    })
  })
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve)
  })
  const { port } = server.address() as AddressInfo
  return {
    url: `http://127.0.0.1:${String(port)}${BASE_PATH}`,
    serve(dir) {
      root = normalize(dir)
    },
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.closeAllConnections()
        server.close((error) => {
          if (error) reject(error)
          else resolve()
        })
      }),
  }
}
