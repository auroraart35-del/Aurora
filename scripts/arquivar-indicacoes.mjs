// Arquiva automaticamente semanas anteriores de src/data/indicacoes.json
// em src/data/indicacoes_acervo.json sempre que o número da semana mudar.
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const INDICACOES_REL = 'src/data/indicacoes.json';
const ACERVO_REL = 'src/data/indicacoes_acervo.json';
const INDICACOES_PATH = new URL(`../${INDICACOES_REL}`, import.meta.url);
const ACERVO_PATH = new URL(`../${ACERVO_REL}`, import.meta.url);

function git(args) {
  return execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8' }).trim();
}

function parseJsonSafe(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const atual = parseJsonSafe(await readFile(INDICACOES_PATH, 'utf8'));
if (!atual || !atual.semana) {
  console.log('src/data/indicacoes.json inválido ou sem número de semana.');
  process.exit(0);
}
const atualSemana = String(atual.semana).trim();

let acervo = [];
try {
  const rawAcervo = await readFile(ACERVO_PATH, 'utf8');
  const parsed = parseJsonSafe(rawAcervo);
  if (Array.isArray(parsed)) acervo = parsed;
} catch {
  acervo = [];
}

// Descobre o commit em que indicacoes_acervo.json foi criado para não puxar
// rascunhos anteriores à criação do acervo.
let initCommits = [];
try {
  const out = git(['log', '--diff-filter=A', '--format=%H', '--', ACERVO_REL]);
  initCommits = out ? out.split(/\r?\n/).filter(Boolean) : [];
} catch {
  initCommits = [];
}

const initCommit = initCommits.length ? initCommits[initCommits.length - 1] : null;

let candidatos = [];
if (initCommit) {
  try {
    const out = git(['log', `${initCommit}..HEAD`, '--format=%H', '--', INDICACOES_REL]);
    const posteriores = out ? out.split(/\r?\n/).filter(Boolean) : [];
    candidatos = [...posteriores, initCommit];
  } catch {
    candidatos = [initCommit];
  }
} else {
  candidatos = ['HEAD'];
}

// Percorre do mais recente ao mais antigo: o primeiro registro de cada semana
// diferente da atual representa o estado final daquela semana antes da troca.
const anterioresPorSemana = new Map();
for (const commit of candidatos) {
  let raw;
  try {
    raw = git(['show', `${commit}:${INDICACOES_REL}`]);
  } catch {
    continue;
  }
  const snap = parseJsonSafe(raw);
  const sem = String(snap?.semana ?? '').trim();
  if (!sem || sem === atualSemana) continue;
  if (!anterioresPorSemana.has(sem)) {
    anterioresPorSemana.set(sem, {
      semana: sem,
      data: String(snap.data ?? ''),
      itens: Array.isArray(snap.itens) ? snap.itens : [],
    });
  }
}

const existentes = new Set(
  acervo.map((s) => String(s?.semana ?? '').trim()).filter(Boolean)
);

const adicionadas = [];
for (const [sem, entrada] of anterioresPorSemana) {
  if (!existentes.has(sem)) {
    acervo.push(entrada);
    existentes.add(sem);
    adicionadas.push(sem);
  }
}

if (adicionadas.length === 0) {
  console.log('Nenhuma semana nova para arquivar.');
  process.exit(0);
}

acervo.sort((a, b) =>
  String(b?.semana ?? '').localeCompare(String(a?.semana ?? ''), 'pt-BR', { numeric: true })
);

await writeFile(ACERVO_PATH, JSON.stringify(acervo, null, 2) + '\n', 'utf8');
console.log(`Arquivada(s) ${adicionadas.length} semana(s): ${adicionadas.join(', ')}.`);
