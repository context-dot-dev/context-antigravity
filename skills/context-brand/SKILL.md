---
name: context-brand
description: Find a company's logo URLs and color palette and turn observed colors into design tokens or CSS variables.
---

# Build a brand reference

Call Context.dev `brand` with one identifier. For a known company domain use a bare host such as `{"domain":"linear.app"}`. For an exact public page use `url` instead. If the name is ambiguous, verify the company domain before using any assets.

Check the returned identity and source. Preserve the original asset URLs, color values and any supplied logo variants. Report missing fields. Distinguish detected styles from published brand guidelines.

When asked for CSS, follow the project's naming conventions. Without documented roles, use neutral names like `--brand-color-1`. Label any proposed foreground or background assignments and check contrast before recommending them for text. Provide a snippet unless the user requested project edits.
