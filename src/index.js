const CHECKS = [
  { id: 'query-syntax', points: 10, message: 'Documents search query syntax.', test: t => /(query syntax|search syntax|q=|query parameter|search term|operator|phrase|keyword)/i.test(t) },
  { id: 'operators', points: 9, message: 'Lists supported operators.', test: t => /(AND|OR|NOT|operator|exact phrase|wildcard|prefix|suffix|field:|minus|\*)/i.test(t) },
  { id: 'field-filters', points: 8, message: 'Explains field filters.', test: t => /(filter|field|status|type|tag|category|owner|created_at|updated_at|date range)/i.test(t) },
  { id: 'sorting-ranking', points: 8, message: 'Explains sorting or ranking.', test: t => /(sort|order|ranking|relevance|score|boost|rank|created_at desc|ascending|descending)/i.test(t) },
  { id: 'pagination', points: 8, message: 'Documents pagination behavior.', test: t => /(page|pagination|cursor|limit|offset|next_cursor|has_more|per_page)/i.test(t) },
  { id: 'escaping-encoding', points: 9, message: 'Covers escaping and URL encoding.', test: t => /(escape|escaping|URL encode|urlencode|encodeURIComponent|reserved character|quote|special character)/i.test(t) },
  { id: 'case-locale', points: 5, message: 'Mentions case, locale, or normalization.', test: t => /(case-sensitive|case insensitive|lowercase|locale|unicode|accent|normalization|stemming)/i.test(t) },
  { id: 'indexing-freshness', points: 8, message: 'Explains indexing/freshness delays.', test: t => /(index|indexed|indexing|freshness|eventual consistency|delay|lag|reindex)/i.test(t) },
  { id: 'limits-performance', points: 8, message: 'States limits and performance rules.', test: t => /(limit|maximum|max|timeout|rate limit|too broad|performance|expensive|429|query length)/i.test(t) },
  { id: 'empty-no-results', points: 5, message: 'Documents empty/no-result behavior.', test: t => /(no results|empty result|zero results|empty query|blank query|fallback)/i.test(t) },
  { id: 'errors', points: 7, message: 'Documents search errors.', test: t => /(400|invalid query|syntax error|malformed|unsupported operator|error code|bad request)/i.test(t) },
  { id: 'examples', points: 10, message: 'Includes concrete search examples.', test: t => /(curl|```bash|```json|GET\s+\/|https?:\/\/)/i.test(t) && /(search|q=|query|filter|sort)/i.test(t) },
  { id: 'security-privacy', points: 3, message: 'Mentions security/privacy boundaries.', test: t => /(permission|authorization|tenant|private|PII|redact|access control|scope)/i.test(t) },
  { id: 'troubleshooting', points: 2, message: 'Has troubleshooting guidance.', test: t => /(troubleshooting|debug|common errors|diagnose|support)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditSearchQueryDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}
export const auditSdkAuthDocs = auditSearchQueryDocs;

function buildWarnings(text) {
  const warnings = [];
  if (/(AND|OR|NOT|operator|wildcard|phrase)/i.test(text) && !/(escape|URL encode|quote|special character)/i.test(text)) warnings.push('Search operator docs should explain escaping and URL encoding.');
  if (/(sort|ranking|relevance)/i.test(text) && !/(tie-break|deterministic|created_at|id|stable)/i.test(text)) warnings.push('Sort/ranking docs should mention deterministic ordering or tie-breakers.');
  if (/(index|search)/i.test(text) && !/(freshness|delay|eventual|reindex|lag)/i.test(text)) warnings.push('Search docs should explain indexing freshness and eventual consistency.');
  if (/(filter|tenant|permission|private)/i.test(text) && !/(authorization|access control|scope|isolation)/i.test(text)) warnings.push('Search filters should state authorization and tenant isolation boundaries.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'query-syntax': 'Document the query syntax: q parameter, phrases, keywords, fields, and examples.',
    operators: 'List supported operators such as AND, OR, NOT, quotes, wildcards, prefixes, and field operators.',
    'field-filters': 'Explain filterable fields, date ranges, tags, status, owner, category, and supported values.',
    'sorting-ranking': 'Document sort fields, relevance ranking, score, boost behavior, and stable tie-breakers.',
    pagination: 'Explain cursor/offset pagination, page size, limit, next_cursor, and has_more.',
    'escaping-encoding': 'Show how to escape special characters and URL-encode queries safely.',
    'case-locale': 'Mention case sensitivity, Unicode, accents, locale, normalization, or stemming.',
    'indexing-freshness': 'Explain indexing delay, eventual consistency, reindexing, and freshness expectations.',
    'limits-performance': 'State query length, result limits, timeout, rate limits, and expensive-query behavior.',
    'empty-no-results': 'Document empty query and zero-result responses.',
    errors: 'Document 400 invalid_query, syntax errors, unsupported operators, and error response shape.',
    examples: 'Add curl/JSON examples for keyword, phrase, filter, sort, pagination, and error cases.',
    'security-privacy': 'Mention permission filtering, tenant isolation, private data, scopes, and PII boundaries.',
    troubleshooting: 'Add troubleshooting guidance for no results, stale indexes, escaping, and slow queries.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-search-query-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
