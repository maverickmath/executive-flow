import { createContext, useCallback, useContext, useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { appPath, normalizeBase, publicAsset, publicHref } from './basePath'

type RouterValue = {
  path: string
  navigate: (to: string) => void
  asset: (file: string) => string
  toHref: (path: string) => string
}

const RouterContext = createContext<RouterValue | null>(null)

export function Router({ children, base }: { children: ReactNode; base?: string }) {
  const resolvedBase = normalizeBase(base ?? import.meta.env.BASE_URL)
  const [path, setPath] = useState(() => appPath(window.location.pathname, resolvedBase))

  useEffect(() => {
    const read = () => setPath(appPath(window.location.pathname, resolvedBase))
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [resolvedBase])

  const navigate = useCallback(
    (to: string) => {
      const href = publicHref(to, resolvedBase)
      if (window.location.pathname !== href) window.history.pushState(null, '', href)
      setPath(appPath(href, resolvedBase))
      window.scrollTo({ top: 0 })
    },
    [resolvedBase],
  )

  const asset = useCallback((file: string) => publicAsset(file, resolvedBase), [resolvedBase])
  const toHref = useCallback((to: string) => publicHref(to, resolvedBase), [resolvedBase])

  return <RouterContext.Provider value={{ path, navigate, asset, toHref }}>{children}</RouterContext.Provider>
}

export function useRouter() {
  const value = useContext(RouterContext)
  if (!value) throw new Error('useRouter must be used within Router')
  return value
}

export function Link({
  href,
  className,
  children,
  ariaLabel,
}: {
  href: string
  className?: string
  children: ReactNode
  ariaLabel?: string
}) {
  const { navigate, path, toHref } = useRouter()
  const current = path === href || (href !== '/' && path.startsWith(`${href}/`))
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    navigate(href)
  }
  return (
    <a href={toHref(href)} aria-label={ariaLabel} aria-current={current ? 'page' : undefined} className={className} onClick={onClick}>
      {children}
    </a>
  )
}
