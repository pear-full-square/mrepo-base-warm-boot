// mrepos: warm-boot/mrepos, the install's mrepos as its folder holds
// them, read only (README.md beside it).
import { mreposOf, registered } from '../../internal/folders/index.js'

export async function mrepos (exec) {
  const work = exec.runtime.work
  if (!work) throw new Error('no work folder: the install\'s folders are not here')
  const folders = await exec.step('folder', r => ({ mrepos: r.length }), async () => registered(mreposOf(work)))
  // (the boot mrepo's folder is mrepos/boot, its unique URI local/boot)
  const out = folders.map(f => ({ uri: f === 'boot' ? 'local/boot' : f, folder: f }))
  out.sort((a, b) => (a.uri < b.uri ? -1 : a.uri > b.uri ? 1 : 0))
  exec.log('info', 'mrepos', { found: out.length })
  return out
}
