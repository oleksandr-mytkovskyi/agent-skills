import path from 'node:path';
import { readJson, writeJson } from './skills.js';

const CONTEXT7 = { type: 'http', url: 'https://mcp.context7.com/mcp' };

/** Read every project file up front, so bad JSON fails before anything is written. */
export function readProject(projectDir) {
  const configPath = path.join(projectDir, '.sdd', 'config.json');
  const mcpPath = path.join(projectDir, '.mcp.json');
  const config = readJson(configPath, {});
  const mcp = readJson(mcpPath, {});
  const servers = mcp.mcpServers ?? {};
  if (typeof servers !== 'object' || Array.isArray(servers)) {
    throw new Error(`${mcpPath}: "mcpServers" must be an object, so nothing was changed.`);
  }
  return { configPath, mcpPath, config, mcp: { ...mcp, mcpServers: servers } };
}

/** Save the choices. Returns what happened to the Context7 entry in .mcp.json. */
export function saveProject(project, { github, context7 }) {
  writeJson(project.configPath, { ...project.config, github, context7 });

  const present = Object.hasOwn(project.mcp.mcpServers, 'context7');
  if (!context7) return present ? 'left' : 'off';
  if (present) return 'present';
  project.mcp.mcpServers.context7 = CONTEXT7;
  writeJson(project.mcpPath, project.mcp);
  return 'added';
}
