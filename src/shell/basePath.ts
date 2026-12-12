/** Turns a deploy prefix into the form Vite uses for `base`: `/` or `/executive-flow/`. */
export function normalizeBase(input: string | undefined | null): string {
  const value = (input ?? '').trim()
  if (value === '' || value === '/') return '/'
  const withLead = value.startsWith('/') ? value : `/${value}`
  return withLead.endsWith('/') ? withLead : `${withLead}/`
}

/** App route (`/hoje`) from the browser pathname, dropping the deploy prefix. */
export function appPath(pathname: string, base: string): string {
  const normalized = normalizeBase(base)
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`
  let relative = path
  if (normalized !== '/') {
    const prefix = normalized.slice(0, -1)
    if (path === prefix || path === normalized) relative = '/'
    else if (path.startsWith(`${prefix}/`)) relative = path.slice(prefix.length) || '/'
  }
  if (relative.length > 1 && relative.endsWith('/')) relative = relative.slice(0, -1)
  return relative || '/'
}

/** Browser URL for an app route, including the deploy prefix. */
export function publicHref(path: string, base: string): string {
  const normalized = normalizeBase(base)
  const app = path.startsWith('/') ? path : `/${path}`
  const trimmed = app.length > 1 && app.endsWith('/') ? app.slice(0, -1) : app
  if (normalized === '/') return trimmed
  if (trimmed === '/') return normalized
  return `${normalized.slice(0, -1)}${trimmed}`
}

/** Public file URL (`favicon.svg`) under the deploy prefix. */
export function publicAsset(file: string, base: string): string {
  const normalized = normalizeBase(base)
  const name = file.replace(/^\/+/, '')
  return `${normalized}${name}`
}
