import { readFile } from 'node:fs/promises';

const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const workflow = await readFile(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
const matrixMatch = workflow.match(/^\s*node:\s*\[([^\]]+)\]/m);
if (!matrixMatch) throw new Error('CI Node version matrix was not found');

const matrixVersions = matrixMatch[1].split(',').map((value) => Number(value.trim()));
if (matrixVersions.some((version) => !Number.isInteger(version))) {
  throw new Error(`CI Node matrix must contain integer major versions: ${matrixMatch[1]}`);
}
const engine = packageJson.engines?.node;
const expected = engine?.match(/^>=([0-9]+)\s+<([0-9]+)$/);
if (!expected) throw new Error(`engines.node must use the supported >=MIN <MAX format (found ${engine ?? 'missing'})`);
const min = Number(expected[1]);
const exclusiveMax = Number(expected[2]);
const expectedVersions = [];
for (let version = min; version < exclusiveMax; version += 2) expectedVersions.push(version);
if (exclusiveMax > min && !expectedVersions.includes(exclusiveMax - 1)) expectedVersions.push(exclusiveMax - 1);
expectedVersions.sort((a, b) => a - b);

if (JSON.stringify(matrixVersions) !== JSON.stringify(expectedVersions)) {
  throw new Error(`CI Node matrix [${matrixVersions}] does not match engines.node ${engine}; expected [${expectedVersions}]`);
}
console.log(`Node support aligned: engines.node ${engine}; CI matrix [${matrixVersions}]`);
