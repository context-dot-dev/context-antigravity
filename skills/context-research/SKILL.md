---
name: context-research
description: Check current documentation, verify a claim or compare live sources with inline citations using Context.dev.
---

# Check the web evidence

1. Identify the claim, version and date the user cares about. For a project dependency, check the installed version before looking up its documentation. Keep private project details local.
2. Use `search` for discovery. Prefer primary sources. Choose a specialized index such as news or scholar only when appropriate. If the documentation domain is known, use `map` with a small limit to locate relevant pages. Skip discovery for supplied links.
3. If excerpts leave a gap, use `scrape` with up to five distinct URLs in `urls`. Use `focus` to isolate the relevant passage. For a requested site survey, scope `crawl` to the requested section and page budget.
4. Compare publication dates with effective dates. For example, distinguish a feature announced in a release post from support in the user's installed version. Report conflicting or missing evidence.
5. Lead with the answer. Link each material finding to its source. For comparisons, give each option a row and include a source column.

For a research question that calls for a synthesized answer, use `answer` and inspect the cited sources behind important claims. Skip a second search when the evidence already answers the question.

For requested company or professional research, use the companies or people index of `search` for discovery. Use `enrich` for a specific person with a supplied professional identifier. Check employer and identity before attributing results. Never infer an email address.
