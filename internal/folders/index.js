// folders: an install's folders, read and written as files; no schema, no
// repository opened, nothing of the platform's modules used (README.md
// beside it).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync } from 'bare-fs'
import { join, relative, dirname } from 'bare-path'
import Bundle from 'bare-bundle'

// The install's folders, in its work folder.
export const storeOf = work => join(work, 'packages')
export const typesOf = work => join(work, 'avro')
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

// The type files a package's bundle carries: its own (types/<name>.avsc,
// schemas/<name>.json) and each of its modules' (modules/<org>/<module>/...),
// each by the URI its place gives it, <org>/<unit>/<name>.
// -> [{ uri, file, bytes }]
const OWN = /^\/(types|schemas)\/([^/]+)\.(avsc|json)$/
const MODULE = /^\/modules\/([^/]+)\/([^/]+)\/(types|schemas)\/([^/]+)\.(avsc|json)$/
export function carried ({ store, pkg }) {
  const bundle = Bundle.from(readFileSync(join(store, `${pkg}.bundle`)))
  const out = []
  for (const file of Object.keys(bundle.files).sort()) {
    const own = OWN.exec(file)
    const mod = own ? null : MODULE.exec(file)
    if (own) out.push({ uri: `${pkg}/${own[2]}`, file, bytes: bundle.read(file) })
    else if (mod) out.push({ uri: `${mod[1]}/${mod[2]}/${mod[4]}`, file, bytes: bundle.read(file) })
  }
  return out
}

// Every package's type files written into the types folder, a file each at
// its URI (<folder>/<org>/<unit>/<name>.avsc), as bytes: one there with the
// same bytes is left; with other bytes, left and counted.
// -> { files, added, differing: [uri...] }
export function extract ({ store, folder, packages }) {
  let files = 0
  let added = 0
  const differing = []
  for (const pkg of packages) {
    for (const t of carried({ store, pkg })) {
      files++
      const at = join(folder, ...t.uri.split('/')) + '.avsc'
      if (!existsSync(at)) { mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, t.bytes); added++ } else if (!readFileSync(at).equals(t.bytes) && !differing.includes(t.uri)) differing.push(t.uri)
    }
  }
  return { files, added, differing }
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
