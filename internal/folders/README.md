# folders

An install's folders, read and written as files: its store, its types folder, its mrepos.

No schema, no repository opened, nothing of the platform's modules: the
runtime's file, path and bundle libraries only.

## Signature

- `extract({ store, folder, packages })`: every package's type files
  written into the types folder, a file each at its URI
  (`<folder>/<org>/<unit>/<name>.avsc`), as bytes.
- `carried({ store, pkg })`: the type files a package's bundle carries:
  its own (`types/<name>.avsc`, `schemas/<name>.json`), named
  `<org>/<package>/<name>`, and each of its modules'
  (`modules/<org>/<module>/types/` or `schemas/`), named
  `<org>/<module>/<name>`.

## Returns

- `extract`: `{ files, added, differing }`: how many the packages carry,
  how many were written, and the URIs of those already there with other
  bytes (left as they are).
- `carried`: `[{ uri, file, bytes }]`, in path order.

## Also exported

- `storeOf(work)`, `typesOf(work)`, `mreposOf(work)`: the install's
  folders, `<work>/packages`, `<work>/avro`, `<work>/mrepos`.
- `placed(store)`: the packages in a store, `[<org>/<package>...]`.
- `listed(folder)`: the type files in the types folder, by URI.
- `registered(base)`: every mrepo's folder under `base`, by its path
  there; a folder with `.git` ends it.
