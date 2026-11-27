# mrepo-base-warm-boot

The mrepo warm-boot protocol: an install's folder-based data read, schema-less.

What an install holds in plain folders, needing nothing running: its
mrepos, a folder each under its work folder's `mrepos/`. The protocol
reads them. Offered by `haiccing/base-package-warm-boot`.

## Links

- [external](external/)
- [internal](internal/)
- [test](test/)

## Commands

```
haicc . warm-boot/mrepos
```

## Design

- **No dependencies** (the human, 2026-11-26: "only use and copy in what
  you need. No dependencies."): it imports the runtime's file and path
  libraries, nothing of the platform's modules.
- **Schema-less, disjoint from the schema-aware code**.
- **The folders are the contract**: `<work>/mrepos/<unique URI>/`, an
  mrepo's folder the one holding `.git`.
- **For the mrepo registry**: the folder first, an mrepo on top of it
  later (`base-docs-vision`, "Solutions").
- **Its type files' part removed** (2026-11-27): it wrote every placed
  package's type files into a skeleton of the schema registry; with no
  skeleton (a runtime holds its essential types in its own mrepo's
  `avro` layer, the registry loads from the store) nothing used it.
- **Reads only**.

## Tests

- `brittle-bare test/*.test.js` (Bare installed): a work folder written for it, folders under its `mrepos/`: the mrepos by folder; each test by its name in [test/](test/).
