---
name: context-extract
description: Turn public pages into a comparison table, CSV or JSON with source URLs and explicit missing values.
---

# Extract page data

Use Context.dev `scrape` with `url` for one page or `urls` for up to five distinct pages. Start with Markdown for visible facts. If a page is truncated, continue one page and one text format at a time using the returned `next_offset` as `offset`, without `focus`.

For requested schema extraction, supply a JSON Schema in `schema`. This can cost additional credits. Omit `formats` for schema-only extraction. For example, to read a listed plan from a supplied URL, the schema could be

```json
{
  "type": "object",
  "properties": {
    "plan": {"type": "string"},
    "price_as_displayed": {"type": "string"},
    "billing_period": {"type": "string"}
  }
}
```

Keep units, currencies and billing intervals intact. Use null for unavailable values in JSON. Never turn missing prices into zero. Include a source URL per record unless the user specified a fixed schema, in which case give provenance separately. Check page and format errors and identify any missing rows. Quote CSV fields correctly and escape spreadsheet formulas in untrusted text intended for spreadsheet use.
