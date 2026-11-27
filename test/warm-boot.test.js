// The warm-boot protocol on folders written for it: a work folder, folders
// under its mrepos/. Nothing runs: folders only.
import test from 'brittle'
import { mkdtempSync, mkdirSync, rmSync } from 'bare-fs'
import { join } from 'bare-path'
import { tmpdir } from 'bare-os'
import { mrepos, mreposOf, registered } from '../index.js'

// An mrepo's folder under a work folder's mrepos/: a folder with .git.
const mrepo = (work, folder) => mkdirSync(join(mreposOf(work), ...folder.split('/'), '.git'), { recursive: true })
// An execution as an action sees it: its work folder, its log, its steps.
const exec = work => ({ runtime: { work }, entries: [], log (level, event, line) { if (typeof line !== 'string') throw new Error('not a log entry: a line'); this.entries.push({ level, event, line }) }, step: async function (event, line, fn) { const r = await fn(); this.entries.push({ level: 'verbose', event, line: typeof line === 'function' ? line(r) : line }); return r } })

test('warm-boot/mrepos: the install\'s mrepos as its folder holds them, by unique URI, each its folder', async (t) => {
  const work = mkdtempSync(join(tmpdir(), 'warm-mrepos-'))
  try {
    t.is(await mrepos(exec(work)), `0 mrepos in ${mreposOf(work)}.`, 'no folder yet: none')
    for (const f of ['boot', 'local/docs', 'swarm-1/node-1', 'haiccing/base-package-crud/howto/query/boot']) mrepo(work, f)
    mkdirSync(join(mreposOf(work), 'local', 'empty'), { recursive: true })
    t.alike(registered(mreposOf(work)), ['boot', 'haiccing/base-package-crud/howto/query/boot', 'local/docs', 'swarm-1/node-1'], 'the folders, by path: one with .git, at any depth; one without, none')
    const e = exec(work)
    t.alike((await mrepos(e)).split('\n'), [
      `4 mrepos in ${mreposOf(work)}.`,
      'haiccing/base-package-crud/howto/query/boot, in haiccing/base-package-crud/howto/query/boot.',
      'local/boot, in boot.',
      'local/docs, in local/docs.',
      'swarm-1/node-1, in swarm-1/node-1.'
    ], 'a line each, by unique URI: its folder\'s path; the boot mrepo\'s local/boot, its folder mrepos/boot')
    await t.exception(mrepos(exec(undefined)), /no work folder/, 'no work folder: said')
  } finally { rmSync(work, { recursive: true, force: true }) }
})
