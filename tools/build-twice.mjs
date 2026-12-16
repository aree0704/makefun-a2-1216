// Runs main.ts twice into two fresh output directories (no network needed) and compares
// every file byte for byte by SHA-256, plus one digest over the whole tree.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';

function walk(dir, root = dir, files = []) {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, root, files);
    else files.push(relative(root, p));
  }
  return files;
}

function buildOnce(label) {
  const out = mkdtempSync(join(tmpdir(), `twinlight-${label}-`));
  execFileSync(process.execPath, ['main.ts'], { env: { ...process.env, MAKEFUN_OUTPUT_DIR: out }, stdio: 'inherit' });
  const files = walk(out).map((f) => ({ f, sha: createHash('sha256').update(readFileSync(join(out, f))).digest('hex') }));
  const tree = createHash('sha256').update(files.map((x) => `${x.sha}  ${x.f}\n`).join('')).digest('hex');
  const dossier = files.find((x) => x.f === 'dossier.json')?.sha;
  rmSync(out, { recursive: true, force: true });
  return { files, tree, dossier };
}

const a = buildOnce('a');
const b = buildOnce('b');
console.log(`run 1: ${a.files.length} files, tree sha256 ${a.tree}, dossier.json sha256 ${a.dossier}`);
console.log(`run 2: ${b.files.length} files, tree sha256 ${b.tree}, dossier.json sha256 ${b.dossier}`);
const same = a.tree === b.tree;
console.log(same ? 'IDENTICAL: both runs wrote the same bytes' : 'DIFFERENT: the runs disagree');
process.exitCode = same ? 0 : 1;
