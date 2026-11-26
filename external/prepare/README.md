# prepare

Puts the install's folder-based data in place: the type files every placed package carries, into the types folder.

## Signature

`prepare(exec)`: requested as `warm-boot/prepare`, in an mrepo with a
work folder.

## Returns

`{ prepared: true, packages, types: { folder, files, added, differing }, mrepos: { folder, found } }`:
how many packages are placed in the store; the types folder, how many
type files those packages carry, how many were written, and the URIs of
those already there with other bytes; the mrepos' folder and how many
it holds.

## Errors

- No work folder: `no work folder: the install's folders are not here`.

## Design

- **Every package in the store**, not this mrepo's alone: the folder is
  the install's.
- **Bytes copied, nothing read as a schema**: a file that is not valid
  AVRO is the registry's to find.
- **Idempotent**: a file there with the same bytes is left; again,
  nothing added.
- **A file there with other bytes is left**, and said (`differing`,
  logged as a warning): two packages carrying a unit's type in two
  versions.
- **The mrepos' folder is not written**: counted, so the answer says
  what the install holds.
