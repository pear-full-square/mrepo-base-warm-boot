// folders: an install's folders, read as files; no schema, no repository
// opened, nothing of the platform's modules used (README.md beside it).
import { readdirSync, statSync, existsSync } from 'bare-fs'
import { join, relative } from 'bare-path'

// The install's mrepos, in its work folder.
export const mreposOf = work => join(work, 'mrepos')

// Every mrepo's folder under mrepos/, by its path there (no mrepo's folder
// inside another's: a folder with .git ends it). -> [path...]
export function registered (base, at = base) {
  if (!existsSync(at)) return []
  if (existsSync(join(at, '.git'))) return [relative(base, at)]
  return readdirSync(at).sort().filter(n => statSync(join(at, n)).isDirectory()).flatMap(n => registered(base, join(at, n)))
}
