import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const MANIFEST = '.agent-skills.json';

// Line endings are ignored so a Windows checkout doesn't look like a local edit.
function hash(content) {
  return createHash('sha256').update(content.toString('utf8').replace(/\r\n/g, '\n')).digest('hex');
}

function hashFile(file) {
  return fs.existsSync(file) ? hash(fs.readFileSync(file)) : null;
}

function listFiles(dir, prefix = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const rel = prefix + entry.name;
    return entry.isDirectory() ? listFiles(path.join(dir, entry.name), `${rel}/`) : [rel];
  });
}

export function readJson(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  let value;
  try {
    value = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    throw new Error(`${file} is not valid JSON, so nothing was changed: ${error.message}`);
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${file} must contain a JSON object, so nothing was changed.`);
  }
  return value;
}

export function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

export function isInstalled(targetDir) {
  return fs.existsSync(path.join(targetDir, MANIFEST));
}

/**
 * Copy the packaged skills into targetDir. The manifest records the hash of
 * each file as we installed it; a file that differs from it was edited by the
 * user (or was never ours) and is kept unless `force` is set.
 */
export function syncSkills({ sourceDir, targetDir, version, force = false }) {
  const manifestPath = path.join(targetDir, MANIFEST);
  const installed = readJson(manifestPath, {}).files ?? {};
  const files = {};
  const result = { added: [], updated: [], unchanged: [], removed: [], kept: [] };

  for (const rel of listFiles(sourceDir)) {
    const target = path.join(targetDir, rel);
    const content = fs.readFileSync(path.join(sourceDir, rel));
    const wanted = hash(content);
    const current = hashFile(target);

    if (current === wanted) {
      result.unchanged.push(rel);
    } else if (current === null || current === installed[rel] || force) {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content);
      result[current === null ? 'added' : 'updated'].push(rel);
    } else {
      result.kept.push(rel);
      if (installed[rel]) files[rel] = installed[rel];
      continue;
    }
    files[rel] = wanted;
  }

  // Files from an older version that the package no longer has.
  const root = path.resolve(targetDir) + path.sep;
  for (const rel of Object.keys(installed)) {
    if (fs.existsSync(path.join(sourceDir, rel))) continue;
    const target = path.resolve(targetDir, rel);
    // The manifest is a committed file: never let it point outside the skills folder.
    if (!target.startsWith(root)) continue;
    const current = hashFile(target);
    if (current === null) continue;
    if (current === installed[rel]) {
      fs.rmSync(target);
      const parent = path.dirname(target);
      if (parent + path.sep !== root && fs.readdirSync(parent).length === 0) fs.rmdirSync(parent);
      result.removed.push(rel);
    } else {
      result.kept.push(rel);
    }
  }

  writeJson(manifestPath, { version, files });
  return result;
}
