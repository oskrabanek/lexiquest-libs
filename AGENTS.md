# LexiQuest Libraries agent instructions

**Version:** 1.1
**Scope:** Publication packages, catalog and validation in lexiquest-libs
**Purpose:** Keep library changes small and reproducible.
**Status:** Active

## Start with the change

- Release and catalog changes start in [README.md](README.md#current-commands) and [the catalog generator](scripts/generate-library-catalog.mjs). Release ZIPs are the publication inputs. Regenerate catalog and indexes with `npm run library:catalog`.
- Validation changes start in [the package validator](scripts/library-package-utils.mjs) and [pipeline tests](scripts/test-library-pipeline.mjs). The [schemas](schemas/) describe data shapes. Executable publication checks live in the validator and generator.
- For format or compatibility changes, open the sibling `lexiquest` checkout at `docs/README.md#change-map`. Review the package and catalog specifications, accepted ADRs and app importer before changing the contract. Verify both publication and app consumption.

## Invariants and checks

- Publish declarative vocabulary, Quest structure and media. Challenge generation, learning settings and child progress belong to the app.
- Treat archives as untrusted. Enforce path and size limits before reading entry data, verify resource references and release identity, and generate deterministic catalog/index metadata with SHA-256 and size. Preserve existing published releases.
- Run `npm test` for focused pipeline work and `npm run library:check` before committing a release or validator change. For app-facing changes run the affected tests in the sibling app. Track a release separately from pipeline or documentation changes.
- Keep secrets, personal data and temporary build outputs out of commits. Use a feature branch for pipeline work, preserve unrelated changes and report check results and any compatibility limits.
