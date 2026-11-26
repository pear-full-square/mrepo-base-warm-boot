# mrepo-base-warm-boot

The mrepo warm-boot protocol: an install's folder-based data and the access to it, schema-less.

What an install holds in plain folders, needing nothing running: the
type files its placed packages carry, copied out into a folder, a file
a type at its URI, and its mrepos, a folder each. The protocol puts the
type files in place and reads both; the registries are started from
them. It uses no schema to do so: a type file is copied as bytes, never
read as AVRO. Offered by `haiccing/base-package-warm-boot`.

## Links

- [external](external/)
- [internal](internal/)
- [test](test/)

## Commands

```
haicc . warm-boot/prepare
haicc . warm-boot/types
haicc . warm-boot/types haiccing/base-package-rns/lookup-entry
haicc . warm-boot/mrepos
```

## Design

- **No dependencies** (the human, 2026-11-26: "only use and copy in what
  you need. No dependencies."): it imports the runtime's file, path and
  bundle libraries, nothing of the platform's modules; what it needed of
  them is copied in (`internal/folders`).
- **Schema-less, disjoint from the schema-aware code**: no fingerprint,
  no validation, no AVRO name; those are the registry's, once it is up.
- **The registry's skeleton, mounted where the registry is** (the
  human, 2026-11-26: "you will need to mount the skeleton schema
  registry in the same location as the proper one"): the type files in
  the registry mrepo's own position, its `avro` layer's folder,
  `<work>/mrepos/local/avro-registry/avro/`. The schema registry
  component, deployed there, takes that position over and builds its
  proper contents at its commissioning; what reads a type goes on
  reading the same place.
- **The folders are the contract**: `<work>/mrepos/local/avro-registry/avro/<org>/<package>/<name>.avsc`,
  a type file at its URI; `<work>/mrepos/<unique URI>/`. What reads them
  later needs nothing else of this module.
- **Types are a package's**: its own `types/<name>.avsc`; a module
  carries code, no types (the human, 2026-11-26: "types are created
  once at package level, not module").
- **Idempotent**: `prepare` again adds nothing; `types` and `mrepos`
  write nothing.

## Tests

- `brittle-bare test/*.test.js` (Bare installed): a work folder written for it, bundles in its store, folders under its `mrepos/`: the type files carried, extracted, listed, read; the mrepos by folder; each test by its name in [test/](test/).
