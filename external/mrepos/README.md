# mrepos

Lists the install's mrepos as its folder holds them, read only.

## Signature

`mrepos(exec)`: requested as `warm-boot/mrepos`, in an mrepo with a work
folder.

## Returns

`<n> mrepos in <folder>.`, then a line each, by unique URI: `<unique
URI>, in <its folder under mrepos/>.` (the boot mrepo's folder is
`mrepos/boot`, its unique URI `local/boot`).

## Errors

- No work folder: `no work folder: the install's folders are not here`.

## Design

- **The folders only**: no repository opened, so no package, no links;
  those are read where the repository is.
