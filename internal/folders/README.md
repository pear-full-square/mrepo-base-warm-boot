# folders

An install's folders, read and written as files: its store, its types folder, its mrepos.

No schema, no repository opened, nothing of the platform's modules: the
runtime's file, path and bundle libraries only.

## Signature

- `extract({ store, folder, packages })`: every package's type files
  written into the types folder, a file each at its URI
  (`<folder>/<org>/<package>/<name>.avsc`), as bytes.
- `carried({ store, pkg })`: the type files a package's bundle carries:
  its own, `types/<name>.avsc`, named `<org>/<package>/<name>`.

## Returns

- `extract`: `{ files, added, changed }`: how many the packages carry,
  how many were new, how many were there with other bytes and written
  again.
- `carried`: `[{ uri, file, bytes }]`, in path order.

## Design

- **Types are a package's** (the human, 2026-11-26: "types are created
  once at package level, not module. schema contracts operate at
  package level and dock onto protocol actions and data structure but
  not the underlying code."): a package's `types/` only; what its
  modules hold is code, not looked at. So a type has one file, from one
  package.

## Also exported

- `storeOf(work)`, `typesOf(work)`, `mreposOf(work)`: the install's
  folders, `<work>/packages`, `<work>/mrepos/local/avro-registry/avro`
  (the schema registry's own position, its `avro` layer's folder: its
  skeleton, taken over by the registry component deployed there),
  `<work>/mrepos`.
- `REGISTRY`, `LAYER`: `local/avro-registry`, `avro`.
- `placed(store)`: the packages in a store, `[<org>/<package>...]`.
- `listed(folder)`: the type files in the types folder, by URI.
- `registered(base)`: every mrepo's folder under `base`, by its path
  there; a folder with `.git` ends it.
