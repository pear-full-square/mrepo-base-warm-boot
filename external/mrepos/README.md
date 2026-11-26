# mrepos

Lists the install's mrepos as its folder holds them, read only.

## Signature

`mrepos(exec)`: requested as `warm-boot/mrepos`, in an mrepo with a work
folder.

## Returns

`[{ uri, folder }]`, by unique URI: each mrepo's folder under `mrepos/`
and its unique URI, its folder's path (the boot mrepo's folder is
`mrepos/boot`, its unique URI `local/boot`).

## Errors

- No work folder: `no work folder: the install's folders are not here`.

## Design

- **The folders only**: no repository opened, so no package, no links;
  those are read where the repository is.
