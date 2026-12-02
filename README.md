# Micro-frontend Federation

Runtime composition of independently deployed front-end modules, implemented with native ES modules (`import()` of a remote URL) instead of webpack/Vite Module Federation plugins, so the mechanism is visible.

- **Host** registers remotes by URL, loads each once, and calls the remote's `mount(el, ctx)`.
- **Shared registry** guarantees a singleton per dependency, picks the highest compatible version and rejects major mismatches.
- **Event bus** for cross-remote communication (catalog emits `add-to-cart`, cart listens).
- **Failure isolation**: a remote that 404s or breaks the contract shows a fallback and the shell keeps working (tested, and visible in the demo).

**Live demo:** https://princ09.github.io/micro-frontend-federation/

```bash
npm test
```

## Honest limits
Not Webpack/Vite Module Federation itself, and no framework (React/Angular) remotes: remotes are plain DOM modules. No CSS isolation (Shadow DOM would be the next step), no versioned remote manifest, all remotes live in this repo for the demo although the loader accepts any URL.
