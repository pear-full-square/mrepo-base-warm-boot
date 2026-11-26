# types

Reads the type files in the install's types folder: every one by its URI, or one.

## Signature

`types(exec, { uri })`: requested as `warm-boot/types [<URI>]`, the
type's URI where the URI is, in an mrepo with a work folder:

```
haicc . warm-boot/types
haicc . warm-boot/types haiccing/base-package-rns/lookup-entry
```

## Arguments

- `uri`: none, or `.`, every type; a type's URI
  (`<org>/<package>/<name>`), that one. The prefix `main` of a request from
  outside not part of it.

## Returns

- None given: `<n> types mounted at <folder>.`, then a line each, its
  URI, sorted.
- One named: `<URI>: <what it is>` (its schema's `doc`), then its schema
  as it is stored; attached: the file, where it is.

## Errors

- No work folder: `no work folder: the install's folders are not here`.
- A URI the folder does not hold: `unknown type: <URI>`.

## Design

- **Reads only**: `prepare` puts the folder in place.
- **The file's JSON, not a type**: nothing is checked or resolved.
