// prepare: warm-boot/prepare, the install's folder-based data put in
// place (README.md beside it).
import { storeOf, typesOf, mreposOf, placed, extract, registered } from '../../internal/folders/index.js'

export async function prepare (exec) {
  const work = exec.runtime.work
  if (!work) throw new Error('no work folder: the install\'s folders are not here')
  const store = storeOf(work)
  const packages = placed(store)
  const t = await exec.step('types', r => `The types of ${packages.length} packages in the store read: ${r.files} files, ${r.added} added, ${r.changed} changed.`, async () => extract({ store, folder: typesOf(work), packages }))
  const found = await exec.step('mrepos', r => `The install's mrepos folder read: ${r.length} mrepos.`, async () => registered(mreposOf(work)))
  // What is said: the outcome first, then a fact a line: where the
  // registry's skeleton is mounted and what of it changed; the mrepos.
  return [
    'Prepared: the install\'s folder-based data is in place.',
    `The schema registry's skeleton is mounted at ${typesOf(work)}: ${t.files} type files of ${packages.length} packages in the store, ${t.added} added, ${t.changed} changed.`,
    `${found.length} ${found.length === 1 ? 'mrepo' : 'mrepos'} in ${mreposOf(work)}.`
  ].join('\n')
}
