# prepare

Puts the type files every placed package carries into the schema registry's skeleton.

## Signature

`prepare(exec)`: requested as `warm-boot/prepare`, in an mrepo with a
work folder.

## Returns

What it did, said, a fact a line: `Prepared: the install's folder-based
data is in place.`; `The schema registry's skeleton is mounted at
<folder>: <n> type files of <m> packages in the store, <a> added, <c>
changed.` (how many those packages carry, how many were new, how many
written again, their bytes changed); `<n> mrepos in <folder>.`

## Errors

- No work folder: `no work folder: the install's folders are not here`.

## Design

- **Where the registry is**: the types folder is the schema registry's
  own position, its `avro` layer's folder: its skeleton, before the
  registry component is deployed there.
- **Every package in the store**, not this mrepo's alone: the folder is
  the install's.
- **Bytes copied, nothing read as a schema**: a file that is not valid
  AVRO is the registry's to find.
- **A package's own `types/` only**: types are a package's, never a
  module's; a type has one file, from one package.
- **Idempotent**: a file there with the same bytes is left; again,
  nothing written.
- **The folder as the store is**: a package placed again with a type
  changed has its file written again.
- **The mrepos' folder is not written**: counted, so the answer says
  what the install holds.
