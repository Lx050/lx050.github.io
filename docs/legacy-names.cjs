'use strict';
/* The island's runtime modules were published as window.Courtyard* until 2026-12-05 and are now window.Island*.
   Checks compare current files with blobs from older commits (git show <commit>:<path>). Requiring this file
   renames those identifiers in git show output, so the comparisons see the old code under the current names.
   Only `git show` output is touched; other commands and current files are read as they are. */
const cp = require('child_process');
if (!cp.execFileSync.__legacyNames) {
  const original = cp.execFileSync;
  const rename = s => s.replace(/\bCourtyard(?=[A-Z])/g, 'Island');
  const patched = function (file, args, options) {
    const out = original.apply(this, arguments);
    if (file !== 'git' || !Array.isArray(args) || !args.includes('show')) return out;
    if (Buffer.isBuffer(out)) {
      const s = out.toString('latin1');
      return /\bCourtyard[A-Z]/.test(s) ? Buffer.from(rename(s), 'latin1') : out;
    }
    return typeof out === 'string' ? rename(out) : out;
  };
  patched.__legacyNames = true;
  cp.execFileSync = patched;
}
module.exports = s => s.replace(/\bIsland(?=[A-Z])/g, 'Courtyard');
