import { createContext, useCallback, useContext, useEffect, useState, type MouseEvent, type ReactNode } from 'react'

type RouterValue = {
  path: string
  navigate: (to: string) => void
}

const RouterContext = createContext<RouterValue | null>(null)

export function Router({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(() => window.location.pathname)

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = useCallback((to: string) => {
    if (window.location.pathname !== to) window.history.pushState(null, '', to)
    setPath(to)
    window.scrollTo({ top: 0 })
  }, [])

  return <RouterContext.Provider value={{ path, navigate }}>{children}</RouterContext.Provider>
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
  const { navigate, path } = useRouter()
  const current = path === href || (href !== '/' && path.startsWith(`${href}/`))
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    navigate(href)
  }
  return (
    <a href={href} aria-label={ariaLabel} aria-current={current ? 'page' : undefined} className={className} onClick={onClick}>
      {children}
    </a>
  )
}
