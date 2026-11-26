// types: warm-boot/types [<URI>], the type files in the install's types
// folder, read only, the name written where the URI is (README.md beside
// it).
import { readFileSync, existsSync } from 'bare-fs'
import { join } from 'bare-path'
import { typesOf, listed } from '../../internal/folders/index.js'

export async function types (exec, { uri = ['.'] } = {}) {
  const work = exec.runtime.work
  if (!work) throw new Error('no work folder: the install\'s folders are not here')
  const folder = typesOf(work)
  // the name, written where the URI is (main's prefix of a request from
  // outside not part of it); none, or the position itself: every one
  const parts = uri.join('/').split('/').filter(p => p !== '.')
  const name = (parts[0] === 'main' ? parts.slice(1) : parts).join('/')
  if (name === '') {
    const all = await exec.step('folder', r => ({ types: r.length }), async () => listed(folder))
    exec.log('info', 'types', { found: all.length })
    return all.map(u => ({ uri: u }))
  }
  if (name.split('/').includes('..')) throw new Error(`not a type's URI: ${name}`)
  const at = join(folder, ...name.split('/')) + '.avsc'
  if (!existsSync(at)) throw new Error(`unknown type: ${name} (not in the install's types folder: warm-boot/prepare puts it in place)`)
  exec.log('info', 'types', { name, found: 1 })
  return [{ uri: name, schema: JSON.parse(readFileSync(at, 'utf8')) }]
}
