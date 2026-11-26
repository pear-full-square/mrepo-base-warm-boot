// mrepos: warm-boot/mrepos, the install's mrepos as its folder holds
// them, read only (README.md beside it).
import { mreposOf, registered } from '../../internal/folders/index.js'

export async function mrepos (exec) {
  const work = exec.runtime.work
  if (!work) throw new Error('no work folder: the install\'s folders are not here')
  const folders = await exec.step('folder', r => `The install's mrepos folder read, ${mreposOf(work)}: ${r.length} mrepos.`, async () => registered(mreposOf(work)))
  // (the boot mrepo's folder is mrepos/boot, its unique URI local/boot)
  const out = folders.map(f => ({ uri: f === 'boot' ? 'local/boot' : f, folder: f }))
  out.sort((a, b) => (a.uri < b.uri ? -1 : a.uri > b.uri ? 1 : 0))
  return [`${out.length} ${out.length === 1 ? 'mrepo' : 'mrepos'} in ${mreposOf(work)}.`, ...out.map(m => `${m.uri}, in ${m.folder}.`)].join('\n')
}
