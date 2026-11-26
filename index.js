// mrepo-base-warm-boot: its documented methods, a directory each (README.md beside each).
//   external/   the warm-boot protocol's actions: prepare, types, mrepos
//   internal/   the install's folders, read and written as files
export { prepare } from './external/prepare/index.js'
export { types } from './external/types/index.js'
export { mrepos } from './external/mrepos/index.js'
export { storeOf, typesOf, mreposOf, placed, carried, extract, listed, registered, REGISTRY, LAYER } from './internal/folders/index.js'
