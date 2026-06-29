#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { auditSearchQueryDocs, formatReport, parseArgs } from '../src/index.js';

function main(argv) {
  let options;
  try { options = parseArgs(argv); } catch (error) { console.error(error.message); return 2; }
  if (options.help) {
    console.log(`api-search-query-doctor

Usage:
  api-search-query-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]

Checks API search docs for developer-ready query behavior:
  - syntax, operators, filters, sorting/ranking, pagination
  - escaping, locale, indexing freshness, limits, errors
  - examples, security/privacy boundaries, troubleshooting

Examples:
  api-search-query-doctor docs/search.md
  api-search-query-doctor README.md --min-score 90 --json`);
    return 0;
  }
  if (!options.file) { console.error('Missing file. Run: api-search-query-doctor <README.md|docs.md>'); return 2; }
  let text;
  try { text = readFileSync(resolve(options.file), 'utf8'); } catch (error) { console.error(`Cannot read ${options.file}: ${error.message}`); return 2; }
  const report = auditSearchQueryDocs(text, options);
  console.log(options.json ? JSON.stringify(report, null, 2) : formatReport(report));
  const passed = report.score >= options.minScore;
  if (options.expectFail) return passed ? 1 : 0;
  return passed ? 0 : 1;
}
process.exitCode = main(process.argv.slice(2));
