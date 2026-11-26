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
    const all = await exec.step('folder', r => `The types folder read, ${folder}: ${r.length} types.`, async () => listed(folder))
    return [`${all.length} ${all.length === 1 ? 'type' : 'types'} mounted at ${folder}.`, ...all].join('\n')
  }
  if (name.split('/').includes('..')) throw new Error(`not a type's URI: ${name}`)
  const at = join(folder, ...name.split('/')) + '.avsc'
  if (!existsSync(at)) throw new Error(`unknown type: ${name} (not in the install's types folder: warm-boot/prepare puts it in place)`)
  const text = readFileSync(at, 'utf8')
  exec.log('verbose', 'types', `Read ${at}.`)
  // its schema as it is stored, a document read: said, and where it is
  return { message: `${name}: ${JSON.parse(text).doc ?? 'a type'}\n\n${text.trimEnd()}`, attachments: [{ name, type: 'string', at }] }
}
