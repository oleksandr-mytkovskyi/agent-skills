import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { MANIFEST, syncSkills } from '../src/skills.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bin = path.join(root, 'bin', 'agent-skills.js');

function tempDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-skills-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function write(dir, files) {
  for (const [rel, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), content);
  }
}

const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
const json = (dir, rel) => JSON.parse(read(dir, rel));

function cli(cwd, args, home = cwd) {
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  return spawnSync(process.execPath, [bin, ...args], { cwd, env, encoding: 'utf8' });
}

function setup(t, files) {
  const dir = tempDir(t);
  const sourceDir = path.join(dir, 'source');
  const targetDir = path.join(dir, 'target');
  write(sourceDir, files);
  const sync = (force) => syncSkills({ sourceDir, targetDir, version: '1', force });
  return { dir, sourceDir, targetDir, sync };
}

test('installs, then updates files the user did not touch', (t) => {
  const { sourceDir, targetDir, sync } = setup(t, { 'a/SKILL.md': 'one\n' });
  assert.deepEqual(sync().added, ['a/SKILL.md']);
  write(sourceDir, { 'a/SKILL.md': 'two\n' });
  assert.deepEqual(sync().updated, ['a/SKILL.md']);
  assert.equal(read(targetDir, 'a/SKILL.md'), 'two\n');
  assert.deepEqual(sync().unchanged, ['a/SKILL.md']);
});

test('keeps edited files on every update until forced', (t) => {
  const { sourceDir, targetDir, sync } = setup(t, { 'a/SKILL.md': 'one\n' });
  sync();
  write(targetDir, { 'a/SKILL.md': 'mine\n' });
  write(sourceDir, { 'a/SKILL.md': 'two\n' });
  assert.deepEqual(sync().kept, ['a/SKILL.md']);
  assert.deepEqual(sync().kept, ['a/SKILL.md']);
  assert.equal(read(targetDir, 'a/SKILL.md'), 'mine\n');
  assert.deepEqual(sync(true).updated, ['a/SKILL.md']);
  assert.equal(read(targetDir, 'a/SKILL.md'), 'two\n');
});

test('keeps a file with the same name that was there before', (t) => {
  const { targetDir, sync } = setup(t, { 'a/SKILL.md': 'one\n' });
  write(targetDir, { 'a/SKILL.md': 'not ours\n' });
  assert.deepEqual(sync().kept, ['a/SKILL.md']);
  assert.equal(read(targetDir, 'a/SKILL.md'), 'not ours\n');
});

test('CRLF line endings do not count as an edit', (t) => {
  const { sourceDir, targetDir, sync } = setup(t, { 'a/SKILL.md': 'one\n' });
  sync();
  write(targetDir, { 'a/SKILL.md': 'one\r\n' });
  write(sourceDir, { 'a/SKILL.md': 'two\n' });
  assert.deepEqual(sync().updated, ['a/SKILL.md']);
});

test('removes dropped files, but keeps edited ones', (t) => {
  const { sourceDir, targetDir, sync } = setup(t, { 'a/SKILL.md': 'a', 'b/SKILL.md': 'b', 'c/SKILL.md': 'c' });
  sync();
  write(targetDir, { 'c/SKILL.md': 'mine' });
  fs.rmSync(path.join(sourceDir, 'b'), { recursive: true });
  fs.rmSync(path.join(sourceDir, 'c'), { recursive: true });
  const result = sync();
  assert.deepEqual(result.removed, ['b/SKILL.md']);
  assert.deepEqual(result.kept, ['c/SKILL.md']);
  assert.equal(fs.existsSync(path.join(targetDir, 'b')), false);
  assert.equal(read(targetDir, 'c/SKILL.md'), 'mine');
});

test('never deletes outside the skills folder', (t) => {
  const { dir, targetDir, sync } = setup(t, { 'a/SKILL.md': 'a' });
  sync();
  write(dir, { 'victim.txt': 'x' });
  const manifest = json(targetDir, MANIFEST);
  manifest.files['../victim.txt'] = '2d711642b726b04401627ca9fbac32f5c8530fb1903cc4db02258717921a4881';
  write(targetDir, { [MANIFEST]: JSON.stringify(manifest) });
  sync(true);
  assert.equal(read(dir, 'victim.txt'), 'x');
});

test('init installs the skills with integrations off', (t) => {
  const dir = tempDir(t);
  const result = cli(dir, ['init']);
  assert.equal(result.status, 0, result.stderr);
  for (const name of ['start', 'spec', 'architect', 'tickets', 'implement', 'ship']) {
    assert.ok(fs.existsSync(path.join(dir, `.claude/skills/sdd-${name}/SKILL.md`)), name);
  }
  assert.deepEqual(json(dir, '.sdd/config.json'), { github: false, context7: false });
  assert.equal(fs.existsSync(path.join(dir, '.mcp.json')), false);
});

test('Context7 is added next to other servers, and choices are remembered', (t) => {
  const dir = tempDir(t);
  write(dir, { '.mcp.json': JSON.stringify({ mcpServers: { other: { command: 'x' } } }) });
  assert.equal(cli(dir, ['init', '--context7', '--github']).status, 0);
  const { mcpServers } = json(dir, '.mcp.json');
  assert.deepEqual(mcpServers.other, { command: 'x' });
  assert.equal(mcpServers.context7.url, 'https://mcp.context7.com/mcp');
  cli(dir, ['init', '--yes', '--no-github']);
  assert.deepEqual(json(dir, '.sdd/config.json'), { github: false, context7: true });
});

test('an existing context7 entry is not changed', (t) => {
  const dir = tempDir(t);
  const before = JSON.stringify({ mcpServers: { context7: { command: 'mine' } } });
  write(dir, { '.mcp.json': before });
  assert.equal(cli(dir, ['init', '--context7']).status, 0);
  assert.equal(read(dir, '.mcp.json'), before);
});

test('broken .mcp.json stops init before anything is written', (t) => {
  const dir = tempDir(t);
  write(dir, { '.mcp.json': '{ nope' });
  const result = cli(dir, ['init', '--context7']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /not valid JSON/);
  assert.deepEqual(fs.readdirSync(dir), ['.mcp.json']);
});

test('--global uses the home folder and leaves the project alone', (t) => {
  const dir = tempDir(t);
  const home = tempDir(t);
  assert.equal(cli(dir, ['init', '--global'], home).status, 0);
  assert.ok(fs.existsSync(path.join(home, '.claude/skills/sdd-start/SKILL.md')));
  assert.deepEqual(fs.readdirSync(dir), []);
});

test('update needs an install, and bad input fails', (t) => {
  const dir = tempDir(t);
  assert.match(cli(dir, ['update']).stderr, /Run "init" first/);
  assert.equal(cli(dir, ['nope']).status, 1);
  assert.equal(cli(dir, ['init', '--nope']).status, 1);
  assert.equal(cli(dir, ['init', '--global', '--github']).status, 1);
  assert.deepEqual(fs.readdirSync(dir), []);
  cli(dir, ['init']);
  assert.equal(cli(dir, ['update']).status, 0);
});

test('every skill has valid frontmatter and working links', () => {
  const skills = path.join(root, 'skills');
  for (const name of fs.readdirSync(skills)) {
    for (const file of fs.readdirSync(path.join(skills, name))) {
      const text = read(skills, `${name}/${file}`);
      if (file === 'SKILL.md') {
        assert.match(text, new RegExp(`^---\\nname: ${name}\\ndescription: .+\\n`), name);
      }
      for (const [, link] of text.matchAll(/\]\((\.\.?\/[^)]+|[\w-]+\.md)\)/g)) {
        assert.ok(fs.existsSync(path.join(skills, name, link)), `${name}/${file} -> ${link}`);
      }
    }
  }
});
