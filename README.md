# api-search-query-doctor

A zero-dependency CLI that grades API search documentation so developers understand query syntax, filters, sorting, pagination, escaping, freshness, limits, and errors before they ship broken search integrations.

```bash
npx api-search-query-doctor docs/search.md --min-score 85
```

## Checks

- Query syntax and `q` parameter
- Boolean operators, exact phrases, wildcards, field operators
- Field filters and date ranges
- Sorting, ranking, relevance, stable tie-breakers
- Cursor/offset pagination
- Escaping and URL encoding
- Case sensitivity, Unicode, locale, normalization, stemming
- Indexing freshness, eventual consistency, reindexing
- Limits, timeouts, rate limits, expensive queries
- Empty query and no-result behavior
- Invalid query and syntax errors
- Concrete curl/JSON examples
- Authorization, tenant isolation, private data boundaries
- Troubleshooting guidance

## Usage

```bash
api-search-query-doctor README.md
api-search-query-doctor docs/search.md --min-score 90
api-search-query-doctor docs/search.md --json
```

Exit code is non-zero when the score is below the minimum, so it works in CI.

## CI

```yaml
- run: npx api-search-query-doctor docs/search.md --min-score 85
```

## Local development

```bash
npm install
npm run check
```

## License

MIT
