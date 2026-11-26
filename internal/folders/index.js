// folders: an install's folders, read and written as files; no schema, no
// repository opened, nothing of the platform's modules used (README.md
// beside it).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync } from 'bare-fs'
import { join, relative, dirname } from 'bare-path'
import Bundle from 'bare-bundle'

// The install's folders, in its work folder.
export const storeOf = work => join(work, 'packages')
// The types folder: the skeleton of the schema registry, mounted where the
// registry itself is: its mrepo's position (its unique URI), its avro
// layer's folder. The registry component, deployed there, takes it over.
export const REGISTRY = 'local/avro-registry'
export const LAYER = 'avro'
export const typesOf = work => join(work, 'mrepos', ...REGISTRY.split('/'), LAYER)
export const mreposOf = work => join(work, 'mrepos')

// The packages in a store: each bundle, <org>/<package>. -> [name...]
export function placed (store) {
  if (!existsSync(store)) return []
  const out = []
  for (const org of readdirSync(store).sort()) {
    const d = join(store, org)
    if (!statSync(d).isDirectory()) continue
    for (const f of readdirSync(d).sort()) if (f.endsWith('.bundle')) out.push(`${org}/${f.slice(0, -'.bundle'.length)}`)
  }
  return out
}

// The type files a package's bundle carries: its own, types/<name>.avsc,
// each by its URI, <org>/<package>/<name>. Types are a package's: what its
// modules hold is code, not looked at. -> [{ uri, file, bytes }]
const TYPE = /^\/types\/([^/]+)\.avsc$/
export function carried ({ store, pkg }) {
  const bundle = Bundle.from(readFileSync(join(store, `${pkg}.bundle`)))
  const out = []
  for (const file of Object.keys(bundle.files).sort()) {
    const m = TYPE.exec(file)
    if (m) out.push({ uri: `${pkg}/${m[1]}`, file, bytes: bundle.read(file) })
  }
  return out
}

// Every package's type files written into the types folder, a file each at
// its URI (<folder>/<org>/<package>/<name>.avsc), as bytes; a type is one
// package's, so a file there is that package's own, written again when its
// bytes changed. -> { files, added, changed }
export function extract ({ store, folder, packages }) {
  let files = 0
  let added = 0
  let changed = 0
  for (const pkg of packages) {
    for (const t of carried({ store, pkg })) {
      files++
      const at = join(folder, ...t.uri.split('/')) + '.avsc'
      const there = existsSync(at)
      if (there && readFileSync(at).equals(t.bytes)) continue
      mkdirSync(dirname(at), { recursive: true })
      writeFileSync(at, t.bytes)
      if (there) changed++; else added++
    }
  }
  return { files, added, changed }
}

// The type files in the types folder, by URI. -> [uri...]
export function listed (folder, at = folder) {
  if (!existsSync(at)) return []
  return readdirSync(at).sort().flatMap(n => {
    const p = join(at, n)
    if (statSync(p).isDirectory()) return listed(folder, p)
    return n.endsWith('.avsc') ? [relative(folder, p).slice(0, -'.avsc'.length)] : []
  })
}

// Every mrepo's folder under mrepos/, by its path there (no mrepo's folder
// inside another's: a folder with .git ends it). -> [path...]
export function registered (base, at = base) {
  if (!existsSync(at)) return []
  if (existsSync(join(at, '.git'))) return [relative(base, at)]
  return readdirSync(at).sort().filter(n => statSync(join(at, n)).isDirectory()).flatMap(n => registered(base, join(at, n)))
}
