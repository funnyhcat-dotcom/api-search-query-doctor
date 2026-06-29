# Search query API

Use `GET /v1/search?q=` for full-text search. Query syntax supports keywords, exact phrase quotes, field operators, wildcards, prefixes, and boolean operators.

Supported operators:

- `apple AND banana`
- `apple OR banana`
- `apple NOT archived`
- `"exact phrase"`
- `title:invoice`
- `tag:vip status:open`
- `prefix*` wildcard matching
- `-draft` minus operator

URL encode reserved characters with `encodeURIComponent`. Escape special characters inside quotes with a backslash, for example `"ACME \"North\""`.

```bash
curl "https://api.example.com/v1/search?q=title%3Ainvoice%20AND%20status%3Aopen&limit=20&sort=relevance"
```

Field filters include `status`, `type`, `tag`, `category`, `owner`, `created_at`, `updated_at`, and date range filters such as `created_at>=2026-01-01`.

Sorting supports `relevance`, `created_at desc`, `updated_at asc`, and `score`. Ranking uses text relevance, field boost, recency boost, and exact-match score. Ties are deterministic with `created_at desc` then `id asc`.

Pagination uses cursor pagination with `limit`, `next_cursor`, and `has_more`. Maximum page size is 100.

```json
{
  "results": [{"id":"doc_123","score":0.98}],
  "next_cursor":"cur_abc",
  "has_more": true
}
```

Search is case insensitive by default. Unicode is normalized, accents are folded for supported locales, and English stemming is enabled.

Indexing freshness: new records are usually indexed within 30 seconds. Search is eventually consistent; bulk imports may have a 5 minute delay. Use the reindex endpoint when support asks you to rebuild an index.

Limits and performance: max query length is 512 characters, timeout is 5 seconds, and broad wildcard queries may return 400 `invalid_query` or 429 rate limit. Avoid leading wildcard queries because they are expensive.

Empty query returns the default sort, while no results returns an empty `results: []` array with `has_more: false`.

Error example:

```json
{
  "error": "invalid_query",
  "message": "Unsupported operator near OR OR",
  "status": 400
}
```

Security and privacy: results are filtered by authorization, tenant isolation, access control, scopes, and private-data permissions. PII fields are redacted unless the caller has permission.

Troubleshooting: for no results, check escaping, URL encoding, field names, permissions, indexing freshness, and slow query warnings.
