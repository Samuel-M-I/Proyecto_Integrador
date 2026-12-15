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
 *   node scripts/crear-backlog.mjs --update                # también actualiza los issues que ya existen
 *
 * Los issues se identifican por su código (HU-03, T-01...), no por el título completo.
 * Sin --update, los que ya existen se omiten y solo se crean los nuevos.
 * Con --update, se actualizan su título, descripción, milestone y etiquetas
 * (sin tocar si están abiertos o cerrados). Las etiquetas y milestones nunca se duplican.
 * No agrega los issues al tablero (GitHub Projects): eso se hace desde el tablero
 * con "Add items" o con la automatización "Auto-add to project".
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const update = args.includes('--update');
const pauseMs = Number(process.env.PAUSA_MS ?? 1000);
const valueOf = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : null;
};

const here = dirname(fileURLToPath(import.meta.url));
const explicitFile = valueOf('--file');
const candidates = explicitFile
  ? [resolve(explicitFile)]
  : [resolve(here, '../docs/backlog.json'), resolve(here, '../backlog.json'), resolve(here, 'backlog.json')];
const backlogPath = candidates.find((p) => existsSync(p));
if (!backlogPath) {
  console.error(
    '✖ No encontré backlog.json. Busqué en:\n' +
      candidates.map((p) => `  - ${p}`).join('\n') +
      '\n\nColócalo en docs/backlog.json o indica la ruta con --file <ruta>.',
  );
  process.exit(1);
}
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
  const idOf = (title) => title.split(' · ')[0];
  const existingIssues = new Map();
  if (!dryRun) {
    const list = JSON.parse(
      gh(['issue', 'list', '--state', 'all', '--limit', '1000', '--json', 'number,title,labels', '--repo', slug]),
    );
    for (const issue of list) existingIssues.set(idOf(issue.title), issue);
  }
  const managedPrefixes = ['epica: ', 'prioridad: ', 'SP-'];
  const isManaged = (name) => managedPrefixes.some((p) => name.startsWith(p)) || name === 'historia' || name === 'tarea';

  console.log(`\nIssues (${backlog.stories.length})`);
  let created = 0;
  let updated = 0;
  let skipped = 0;
  for (const s of backlog.stories) {
    const title = issueTitle(s);
    const desired = labelsOf(s);
    const found = existingIssues.get(s.id);

    if (found) {
      if (!update) {
        console.log(`  · ${title} (ya existe, omitido)`);
        skipped++;
        continue;
      }
      console.log(`  · ${title} (actualizado)`);
      if (!dryRun) {
        const editArgs = ['issue', 'edit', String(found.number), '--title', title, '--body', issueBody(s), '--milestone', sprintTitle(s.sprint), '--repo', slug];
        for (const label of desired) editArgs.push('--add-label', label);
        for (const old of found.labels.map((l) => l.name)) {
          if (isManaged(old) && !desired.includes(old)) editArgs.push('--remove-label', old);
        }
        gh(editArgs);
        if (pauseMs > 0) await sleep(pauseMs);
      }
      updated++;
      continue;
    }

    console.log(`  · ${title}  [${s.sp} SP · ${s.priority} · ${sprintTitle(s.sprint)}]`);
    if (!dryRun) {
      const issueArgs = ['issue', 'create', '--title', title, '--body', issueBody(s), '--milestone', sprintTitle(s.sprint), '--repo', slug];
      for (const label of desired) issueArgs.push('--label', label);
      gh(issueArgs);
      if (pauseMs > 0) await sleep(pauseMs); // evita los límites de velocidad de GitHub
    }
    created++;
  }

  console.log(`\n${dryRun ? 'Se crearían' : 'Creados'}: ${created} · ${dryRun ? 'se actualizarían' : 'actualizados'}: ${updated} · omitidos: ${skipped}`);
  if (dryRun) console.log('Ejecuta el script sin --dry-run para aplicarlo de verdad.');
}

main();
