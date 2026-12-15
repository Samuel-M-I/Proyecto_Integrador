#!/usr/bin/env node
/**
 * Carga el backlog (docs/backlog.json) en GitHub: etiquetas, milestones e issues.
 *
 * Requisitos:
 *   - Node 18 o superior
 *   - GitHub CLI (gh) instalado y con sesión iniciada: gh auth login
 *
 * Uso (desde la raíz del repositorio):
 *   node scripts/crear-backlog.mjs --dry-run              # solo muestra lo que haría
 *   node scripts/crear-backlog.mjs                         # usa el repo de la carpeta actual
 *   node scripts/crear-backlog.mjs --repo usuario/repo     # indica el repo explícitamente
 *   node scripts/crear-backlog.mjs --file otro/backlog.json
 *
 * Es idempotente: si un issue con el mismo título ya existe, lo omite;
 * las etiquetas se actualizan y los milestones existentes no se duplican.
 * No agrega los issues al tablero (GitHub Projects): eso se hace desde el tablero
 * con "Add items" o con la automatización "Auto-add to project".
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const valueOf = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : null;
};

const here = dirname(fileURLToPath(import.meta.url));
const backlogPath = resolve(valueOf('--file') ?? resolve(here, '../docs/backlog.json'));
const backlog = JSON.parse(readFileSync(backlogPath, 'utf-8'));

const PRIORITY_COLORS = { imprescindible: 'B60205', importante: 'FBCA04', deseable: '0E8A16' };

function gh(ghArgs) {
  try {
    return execFileSync('gh', ghArgs, { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (error) {
    const detail = error.stderr?.toString().trim() || error.message;
    console.error(`\n✖ Falló: gh ${ghArgs.join(' ')}\n${detail}`);
    process.exit(1);
  }
}

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

function resolveRepo() {
  const explicit = valueOf('--repo');
  if (explicit) return explicit;
  if (dryRun) return 'OWNER/REPO';
  return gh(['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']).trim();
}

const slug = resolveRepo();
const sprintTitle = (id) => backlog.sprints.find((s) => s.id === id).name;
const epicOf = (id) => backlog.epics.find((e) => e.id === id);
const issueTitle = (s) => `${s.id} · ${s.title}`;

function issueBody(s) {
  const lines = [
    `> ${s.story}`,
    '',
    '**Criterios de aceptación**',
    ...s.criteria.map((c) => `- [ ] ${c}`),
    '',
    '---',
    `**Épica:** ${epicOf(s.epic).name} · **Sprint:** ${s.sprint} · **Story points:** ${s.sp} · **Prioridad:** ${s.priority}`,
  ];
  return lines.join('\n');
}

function labelsOf(s) {
  const labels = [`epica: ${epicOf(s.epic).name}`, `prioridad: ${s.priority}`, `SP-${s.sp}`];
  labels.push(s.type === 'tarea' ? 'tarea' : 'historia');
  return labels;
}

async function main() {
  console.log(`${dryRun ? '[simulación] ' : ''}Repositorio: ${slug}`);
  console.log(`Backlog: ${backlogPath}\n`);

  // 1) Etiquetas
  const labels = [
    ...backlog.epics.map((e) => ({ name: `epica: ${e.name}`, color: e.color, description: `Épica ${e.id}` })),
    ...Object.entries(PRIORITY_COLORS).map(([p, color]) => ({ name: `prioridad: ${p}`, color, description: 'Prioridad del backlog' })),
    ...[...new Set(backlog.stories.map((s) => s.sp))].map((sp) => ({ name: `SP-${sp}`, color: 'C5DEF5', description: 'Story points' })),
    { name: 'historia', color: '1D76DB', description: 'Historia de usuario' },
    { name: 'tarea', color: '6B7280', description: 'Tarea técnica' },
  ];
  console.log(`Etiquetas (${labels.length})`);
  for (const l of labels) {
    console.log(`  · ${l.name}`);
    if (!dryRun) gh(['label', 'create', l.name, '--color', l.color, '--description', l.description, '--force', '--repo', slug]);
  }

  // 2) Milestones (uno por sprint)
  const existingMilestones = dryRun
    ? []
    : JSON.parse(gh(['api', `repos/${slug}/milestones?state=all&per_page=100`])).map((m) => m.title);
  console.log(`\nMilestones (${backlog.sprints.length})`);
  for (const sp of backlog.sprints) {
    if (existingMilestones.includes(sp.name)) {
      console.log(`  · ${sp.name} (ya existe)`);
      continue;
    }
    console.log(`  · ${sp.name}`);
    if (!dryRun) gh(['api', `repos/${slug}/milestones`, '-f', `title=${sp.name}`, '-f', `description=${sp.goal}`]);
  }

  // 3) Issues
  const existingIssues = dryRun
    ? new Set()
    : new Set(
        gh(['issue', 'list', '--state', 'all', '--limit', '1000', '--json', 'title', '-q', '.[].title', '--repo', slug])
          .split('\n')
          .filter(Boolean),
      );
  console.log(`\nIssues (${backlog.stories.length})`);
  let created = 0;
  let skipped = 0;
  for (const s of backlog.stories) {
    const title = issueTitle(s);
    if (existingIssues.has(title)) {
      console.log(`  · ${title} (ya existe)`);
      skipped++;
      continue;
    }
    console.log(`  · ${title}  [${s.sp} SP · ${s.priority} · ${sprintTitle(s.sprint)}]`);
    if (!dryRun) {
      const issueArgs = ['issue', 'create', '--title', title, '--body', issueBody(s), '--milestone', sprintTitle(s.sprint), '--repo', slug];
      for (const label of labelsOf(s)) issueArgs.push('--label', label);
      gh(issueArgs);
      await sleep(1000); // evita los límites de velocidad de GitHub
    }
    created++;
  }

  console.log(`\n${dryRun ? 'Se crearían' : 'Creados'}: ${created} issues · omitidos: ${skipped}`);
  if (dryRun) console.log('Ejecuta el script sin --dry-run para crearlos de verdad.');
}

main();
