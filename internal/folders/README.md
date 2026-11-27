# folders

An install's folders, read as files: its mrepos.

No schema, no repository opened, nothing of the platform's modules: the
runtime's file and path libraries only.

## Signature

- `registered(base)`: every mrepo's folder under `base`, by its path
  there; a folder holding `.git` is one, and ends the search below it.

## Returns

- `registered`: `[<path>...]`, sorted.

## Also exported

- `mreposOf(work)`: `<work>/mrepos`.
