// The warm-boot protocol on folders written for it: a work folder, its
// store holding bundles that carry type files, folders under its mrepos/.
// Nothing runs and nothing is read as a schema: files only.
import test from 'brittle'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'bare-fs'
import { join } from 'bare-path'
import { tmpdir } from 'bare-os'
import Bundle from 'bare-bundle'
import { prepare, types, mrepos, storeOf, typesOf, mreposOf, placed, carried, extract, listed, registered } from '../index.js'

// A package placed in a work folder's store: a bundle, its files given.
function pkg (work, name, files) {
  const b = new Bundle()
  for (const [p, v] of Object.entries(files)) b.write(p, Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)))
  const f = join(storeOf(work), `${name}.bundle`)
  mkdirSync(join(f, '..'), { recursive: true })
  writeFileSync(f, b.toBuffer())
}
// An mrepo's folder under a work folder's mrepos/: a folder with .git.
const mrepo = (work, folder) => mkdirSync(join(mreposOf(work), ...folder.split('/'), '.git'), { recursive: true })
// An execution as an action sees it: its work folder, its log, its steps.
const exec = work => ({ runtime: { work }, entries: [], log (level, event, data = {}) { this.entries.push({ level, event, ...data }) }, step: async (event, data, fn) => fn() })

const ANSWER = { type: 'record', name: 'answer', fields: [{ name: 'a', type: 'string' }] }
const THING = { type: 'record', name: 'thing', fields: [{ name: 'n', type: 'long' }] }

test('the folders: a package\'s type files carried, its own types/ only, each by its URI; extracted as bytes, the same again, a changed one written again', (t) => {
  const work = mkdtempSync(join(tmpdir(), 'warm-folders-'))
  try {
    pkg(work, 'haiccing/base', { '/types/answer.avsc': ANSWER, '/types/thing.avsc': THING, '/types/README.md': '# not one', '/schemas/old.json': THING, '/modules/pear-full-square/some-module/types/inner.avsc': THING, '/mrepo/types/x.avsc': '{}' })
    pkg(work, 'haiccing/plain', { '/README.md': '# none' })
    pkg(work, 'splectral/other', { '/types/not-avro.avsc': 'not json at all' })
    const store = storeOf(work)
    t.alike([store, typesOf(work), mreposOf(work)], [join(work, 'packages'), join(work, 'mrepos', 'local', 'avro-registry', 'avro'), join(work, 'mrepos')], 'the install\'s folders: packages/, the registry\'s own position and its avro layer, mrepos/')
    t.alike(placed(store), ['haiccing/base', 'haiccing/plain', 'splectral/other'], 'the packages placed: each bundle, by organisation')
    t.alike(carried({ store, pkg: 'haiccing/base' }).map(c => [c.uri, c.file]), [['haiccing/base/answer', '/types/answer.avsc'], ['haiccing/base/thing', '/types/thing.avsc']], 'carried: its own types/, by the package; a README, schemas/, a module\'s files, a file elsewhere: not one')
    t.alike(carried({ store, pkg: 'haiccing/plain' }), [], 'a package with none')
    const folder = typesOf(work)
    t.alike(extract({ store, folder, packages: placed(store) }), { files: 3, added: 3, changed: 0 }, 'extracted: a file a type')
    t.alike(listed(folder), ['haiccing/base/answer', 'haiccing/base/thing', 'splectral/other/not-avro'], 'listed, by URI')
    t.alike(JSON.parse(readFileSync(join(folder, 'haiccing', 'base', 'answer.avsc'), 'utf8')), ANSWER, 'a file at its URI, its bytes as carried')
    t.is(readFileSync(join(folder, 'splectral', 'other', 'not-avro.avsc'), 'utf8'), 'not json at all', 'bytes copied, nothing read: one that is no schema is there too')
    t.alike(extract({ store, folder, packages: placed(store) }), { files: 3, added: 0, changed: 0 }, 'again: nothing written')
    pkg(work, 'haiccing/base', { '/types/answer.avsc': { ...ANSWER, doc: 'its next version' }, '/types/thing.avsc': THING })
    t.alike(extract({ store, folder, packages: placed(store) }), { files: 3, added: 0, changed: 1 }, 'the package placed again with a type changed: its file written again')
    t.is(JSON.parse(readFileSync(join(folder, 'haiccing', 'base', 'answer.avsc'), 'utf8')).doc, 'its next version', 'the folder as the store is')
    t.alike(registered(mreposOf(work)), [], 'the skeleton is no mrepo: its position holds no repository yet, none listed')
    t.alike([placed(join(work, 'none')), listed(join(work, 'none')), registered(join(work, 'none'))], [[], [], []], 'a folder not there: none')
  } finally { rmSync(work, { recursive: true, force: true }) }
})

test('warm-boot/prepare: every placed package\'s type files into the types folder, the mrepos counted; idempotent', async (t) => {
  const work = mkdtempSync(join(tmpdir(), 'warm-prepare-'))
  try {
    pkg(work, 'haiccing/base', { '/types/answer.avsc': ANSWER })
    pkg(work, 'splectral/other', { '/types/thing.avsc': THING })
    mrepo(work, 'boot')
    const e = exec(work)
    t.alike(await prepare(e), { prepared: true, packages: 2, types: { folder: typesOf(work), files: 2, added: 2, changed: 0 }, mrepos: { folder: mreposOf(work), found: 1 } }, 'the store\'s packages, their type files written, the mrepos there')
    t.ok(existsSync(join(typesOf(work), 'haiccing', 'base', 'answer.avsc')), 'the folder in place')
    t.alike(e.entries.at(-1), { level: 'info', event: 'prepared', packages: 2, files: 2, added: 2, changed: 0, mrepos: 1 }, 'logged')
    t.alike((await prepare(exec(work))).types, { folder: typesOf(work), files: 2, added: 0, changed: 0 }, 'again: nothing written')
    await t.exception(prepare(exec(undefined)), /no work folder/, 'no work folder: said')
  } finally { rmSync(work, { recursive: true, force: true }) }
})

test('warm-boot/types: every type file in the types folder by its URI; one, its JSON as it is; an unknown one said', async (t) => {
  const work = mkdtempSync(join(tmpdir(), 'warm-types-'))
  try {
    t.alike(await types(exec(work), { uri: ['.'] }), [], 'no folder yet: none')
    pkg(work, 'haiccing/base', { '/types/answer.avsc': ANSWER, '/types/thing.avsc': THING })
    await prepare(exec(work))
    const e = exec(work)
    t.alike(await types(e, { uri: ['main', '.'] }), [{ uri: 'haiccing/base/answer' }, { uri: 'haiccing/base/thing' }], 'every type, by URI')
    t.alike(e.entries.at(-1), { level: 'info', event: 'types', found: 2 }, 'logged')
    t.alike(await types(exec(work), {}), await types(exec(work), { uri: ['main'] }), 'none given, or the position: the same')
    t.alike(await types(exec(work), { uri: ['main', 'haiccing/base/answer'] }), [{ uri: 'haiccing/base/answer', schema: ANSWER }], 'one by its URI: its JSON as it is')
    t.alike((await types(exec(work), { uri: ['haiccing', 'base', 'thing'] }))[0].schema, THING, 'its URI in segments: the same')
    await t.exception(types(exec(work), { uri: ['main', 'haiccing/base/none'] }), /unknown type: haiccing\/base\/none/, 'a URI not there: said')
    await t.exception(types(exec(work), { uri: ['main', '../packages/x'] }), /not a type's URI/, 'a path out of the folder: refused')
    await t.exception(types(exec(undefined), {}), /no work folder/, 'no work folder: said')
  } finally { rmSync(work, { recursive: true, force: true }) }
})

test('warm-boot/mrepos: the install\'s mrepos as its folder holds them, by unique URI, each its folder', async (t) => {
  const work = mkdtempSync(join(tmpdir(), 'warm-mrepos-'))
  try {
    t.alike(await mrepos(exec(work)), [], 'no folder yet: none')
    for (const f of ['boot', 'local/docs', 'swarm-1/node-1', 'haiccing/base-package-crud/howto/query/boot']) mrepo(work, f)
    mkdirSync(join(mreposOf(work), 'local', 'empty'), { recursive: true })
    t.alike(registered(mreposOf(work)), ['boot', 'haiccing/base-package-crud/howto/query/boot', 'local/docs', 'swarm-1/node-1'], 'the folders, by path: one with .git, at any depth; one without, none')
    const e = exec(work)
    t.alike(await mrepos(e), [
      { uri: 'haiccing/base-package-crud/howto/query/boot', folder: 'haiccing/base-package-crud/howto/query/boot' },
      { uri: 'local/boot', folder: 'boot' },
      { uri: 'local/docs', folder: 'local/docs' },
      { uri: 'swarm-1/node-1', folder: 'swarm-1/node-1' }
    ], 'by unique URI: its folder\'s path; the boot mrepo\'s local/boot, its folder mrepos/boot')
    t.alike(e.entries.at(-1), { level: 'info', event: 'mrepos', found: 4 }, 'logged')
    await t.exception(mrepos(exec(undefined)), /no work folder/, 'no work folder: said')
  } finally { rmSync(work, { recursive: true, force: true }) }
})
