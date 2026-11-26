# test/

The tests of mrepo-base-warm-boot, a section per file, each test by its name.

## `warm-boot.test.js`

- the folders: a package's type files carried, its own types/ only, each by its URI; extracted as bytes, the same again, a changed one written again
- warm-boot/prepare: every placed package's type files into the types folder, the mrepos counted; idempotent
- warm-boot/types: every type file in the types folder by its URI; one, its JSON as it is; an unknown one said
- warm-boot/mrepos: the install's mrepos as its folder holds them, by unique URI, each its folder
