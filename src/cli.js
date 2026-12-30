import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { readProject, saveProject } from './project.js';
import { isInstalled, syncSkills } from './skills.js';

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(packageDir, 'skills');
const { version } = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8'));

const HELP = `agent-skills ${version}: spec-driven development skills for Claude Code

Usage:
  agent-skills init [options]     Install the skills in this project
  agent-skills update [options]   Refresh installed skills, keeping files you edited

Options:
  --global                        Use ~/.claude/skills instead of this project
  --github, --no-github           Turn GitHub Issues sync on or off (init, project only)
  --context7, --no-context7       Turn Context7 library docs on or off (init, project only)
  -y, --yes                       Don't ask questions; keep saved choices, or off
  --force                         Overwrite skill files you edited
  -h, --help                      Show this help
  -v, --version                   Show the version
`;

const options = {
  global: { type: 'boolean' },
  github: { type: 'boolean' },
  context7: { type: 'boolean' },
  yes: { type: 'boolean', short: 'y' },
  force: { type: 'boolean' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
};

async function choose(flags, saved, ask) {
  const questions = {
    github: 'Track tickets in GitHub Issues? Needs the gh CLI.',
    context7: 'Use Context7 for library docs? Adds it to .mcp.json.',
  };
  const choices = {};
  const rl = ask ? readline.createInterface({ input: process.stdin, output: process.stdout }) : null;
  try {
    for (const [name, question] of Object.entries(questions)) {
      const current = saved[name] === true;
      if (flags[name] !== undefined) {
        choices[name] = flags[name];
      } else if (rl) {
        const answer = (await rl.question(`${question} [${current ? 'Y/n' : 'y/N'}] `)).trim();
        choices[name] = answer ? /^y(es)?$/i.test(answer) : current;
      } else {
        choices[name] = current;
      }
    }
  } finally {
    rl?.close();
  }
  return choices;
}

function report(result, targetDir) {
  const { added, updated, unchanged, removed, kept } = result;
  console.log(`Skills in ${targetDir}`);
  console.log(
    `  ${added.length} added, ${updated.length} updated, ${unchanged.length} unchanged, ${removed.length} removed`,
  );
  if (kept.length) {
    console.warn('Kept these files because they have local changes (--force overwrites them):');
    for (const file of kept) console.warn(`  ${file}`);
  }
}

async function run(argv) {
  const { values: flags, positionals } = parseArgs({
    args: argv,
    options,
    allowPositionals: true,
    allowNegative: true,
  });
  if (flags.version) return console.log(version);
  if (flags.help || positionals.length === 0) return console.log(HELP);

  const [command, ...extra] = positionals;
  if (!['init', 'update'].includes(command) || extra.length) {
    throw new Error(`Unknown command: ${positionals.join(' ')}. Run with --help to see the commands.`);
  }
  const integrationFlag = flags.github !== undefined || flags.context7 !== undefined;
  if (integrationFlag && (flags.global || command === 'update')) {
    throw new Error('--github and --context7 are saved per project: use them with "init", without --global.');
  }

  const projectDir = process.cwd();
  const targetDir = path.join(flags.global ? os.homedir() : projectDir, '.claude', 'skills');
  const sync = () => syncSkills({ sourceDir, targetDir, version, force: flags.force });

  if (command === 'update') {
    if (!isInstalled(targetDir)) {
      throw new Error(`No installed skills found in ${targetDir}. Run "init" first.`);
    }
    return report(sync(), targetDir);
  }
  if (flags.global) {
    report(sync(), targetDir);
    return console.log('\nOpen Claude Code in a project and run /sdd-start.');
  }

  const project = readProject(projectDir);
  const ask = !flags.yes && process.stdin.isTTY && process.stdout.isTTY;
  const choices = await choose(flags, project.config, ask);
  report(sync(), targetDir);
  const context7 = saveProject(project, choices);

  console.log(`GitHub Issues sync: ${choices.github ? 'on' : 'off'}`);
  console.log(`Context7: ${choices.context7 ? 'on' : 'off'}`);
  if (context7 === 'added') console.log('  Added to .mcp.json. Claude Code asks you to approve it on the next start.');
  if (context7 === 'left') console.log('  .mcp.json still has a context7 server. Remove it there if you no longer want it.');
  console.log('\nRestart Claude Code in this project, then run /sdd-start.');
}

export async function main(argv) {
  try {
    await run(argv);
    return 0;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    return 1;
  }
}
