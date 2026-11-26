# prepare

Puts the type files every placed package carries into the schema registry's skeleton.

## Signature

`prepare(exec)`: requested as `warm-boot/prepare`, in an mrepo with a
work folder.

## Returns

`{ prepared: true, packages, types: { folder, files, added, changed }, mrepos: { folder, found } }`:
how many packages are placed in the store; the types folder, how many
type files those packages carry, how many were new and how many were
written again, their bytes changed; the mrepos' folder and how many it
holds.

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
