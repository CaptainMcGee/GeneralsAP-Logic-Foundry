import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readAndValidateAuthoredSource, validateAuthoredSourceShape } from './validate-authored-source.mjs';

const scriptDir = fileURLToPath(new URL('.', import.meta.url));
const defaultTargetPath = resolve(scriptDir, '../../../Data/Archipelago/logic_foundry_ap_world_import.json');
const inputPath = process.argv[2] ? resolve(process.argv[2]) : '';
const targetPath = resolve(process.argv[3] ?? defaultTargetPath);

if (!inputPath) {
  console.error('Usage: npm run save:source -- <downloaded-logic-json> [target-json]');
  process.exit(1);
}

const input = JSON.parse(readFileSync(inputPath, 'utf8'));
validateAuthoredSourceShape(input, inputPath);
const normalized = `${JSON.stringify(input, null, 2)}\n`;

if (existsSync(targetPath)) {
  const existing = readFileSync(targetPath, 'utf8');
  if (existing === normalized) {
    readAndValidateAuthoredSource(targetPath);
    console.log(`unchanged ${targetPath}`);
    process.exit(0);
  }

  const backupDir = resolve(dirname(targetPath), 'backups');
  mkdirSync(backupDir, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = resolve(backupDir, `logic_foundry_ap_world_import.${timestamp}.json`);
  copyFileSync(targetPath, backupPath);
  console.log(`backup ${backupPath}`);
}

mkdirSync(dirname(targetPath), { recursive: true });
const tempPath = `${targetPath}.tmp-${process.pid}`;
writeFileSync(tempPath, normalized);
readAndValidateAuthoredSource(tempPath);
copyFileSync(tempPath, targetPath);
unlinkSync(tempPath);

const { summary } = readAndValidateAuthoredSource(targetPath);
console.log(`saved ${summary.sourcePath}`);
console.log(`clusters=${summary.clusters} unitBuildRules=${summary.unitBuildRules} missions=${summary.missions}`);
