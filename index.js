// mrepo-base-warm-boot: its documented methods, a directory each (README.md beside each).
//   external/   the warm-boot protocol's action: mrepos
//   internal/   the install's folders, read as files
export { mrepos } from './external/mrepos/index.js'
export { mreposOf, registered } from './internal/folders/index.js'
