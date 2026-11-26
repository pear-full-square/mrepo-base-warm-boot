// prepare: warm-boot/prepare, the install's folder-based data put in
// place (README.md beside it).
import { storeOf, typesOf, mreposOf, placed, extract, registered } from '../../internal/folders/index.js'

export async function prepare (exec) {
  const work = exec.runtime.work
  if (!work) throw new Error('no work folder: the install\'s folders are not here')
  const store = storeOf(work)
  const packages = placed(store)
  const t = await exec.step('types', r => ({ packages: packages.length, files: r.files, added: r.added, differing: r.differing.length }), async () => extract({ store, folder: typesOf(work), packages }))
  const found = await exec.step('mrepos', r => ({ mrepos: r.length }), async () => registered(mreposOf(work)))
  exec.log(t.differing.length ? 'warn' : 'info', 'prepared', { packages: packages.length, files: t.files, added: t.added, differing: t.differing.length, mrepos: found.length })
  return { prepared: true, packages: packages.length, types: { folder: typesOf(work), files: t.files, added: t.added, differing: t.differing }, mrepos: { folder: mreposOf(work), found: found.length } }
}
