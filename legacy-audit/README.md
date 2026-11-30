# Archived AI Employee Force audit

This tool inventories the 68 preserved public repositories in Agents-Foundry, validates their GitHub repository IDs and archived state, inventories tracked files including binary asset hashes, and copies only explicitly allowlisted UTF-8 reference files into a temporary audit artifact. It does not checkout or execute any legacy code, import packages, modify archives, or activate agent roles.

Run with Node.js 24 and Git:
```sh
node --test legacy-audit/audit.test.mjs
node legacy-audit/audit.mjs --check
GH_TOKEN=<read-only-token> node legacy-audit/audit.mjs /path/to/new-audit-output
```
Use a read-only GitHub token via the environment (never commit or print it); the workflow uses its read-only token. The generated audit.json records exact commits, blob paths and hashes, selected reference hashes, and 55 draft role identities. Original text remains in its source repository and the workflow artifact. Artifacts expire after 30 days; source repositories remain the durable archive. Binary artwork is inventoried, not republished. Individual license, provenance, product and capability qualification are separate downstream work. No live execution or release acceptance is implied.
