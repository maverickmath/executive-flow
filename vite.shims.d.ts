declare module 'node:fs' {
  export function copyFileSync(src: string, dest: string): void
  export function existsSync(path: string): boolean
}

declare module 'node:path' {
  export function resolve(...paths: string[]): string
}
