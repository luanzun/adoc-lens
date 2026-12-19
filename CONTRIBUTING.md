# Contributing

Thanks for considering a contribution.

## Development

Requirements: Node.js 24+ and npm. Bun is installed as a dev dependency.

```bash
npm ci
npm run typecheck
npm test
npm run build
```

- `npm run dev -- <file.adoc> --no-open` runs the CLI from TypeScript.
- `npm run build` produces `dist/adoc-lens.exe` on Windows or `dist/adoc-lens` on Unix.
- `npm run check` runs typecheck and tests.

## Pull requests

- Keep changes small and focused.
- Add or update a test in `tests/` for behavior changes.
- Update `CHANGELOG.md` when adding user-facing behavior.
- Do not commit `node_modules/`, `dist/`, or preview HTML files.
- Follow the existing TypeScript style; no new runtime dependencies without a clear need.

## Commit style

Use prefixes: `feat:`, `fix:`, `docs:`, `test:`, `chore:`, `refactor:`.

## Licensing

By contributing, you agree that your contributions are licensed under the
project license in [LICENSE](LICENSE), including the Output Exception.
