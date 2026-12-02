// Minimal runtime module federation using native ES modules: a host loads remotes by URL at runtime, remotes expose a mount(el, ctx) contract,
// and a shared-dependency registry enforces one singleton instance (and semver-major compatibility) across micro-frontends.
export class Shared {
  constructor() { this.mods = new Map(); }
  provide(name, version, instance) { const cur = this.mods.get(name); if (cur && cur.version.split('.')[0] !== version.split('.')[0]) throw new Error(`shared ${name}: incompatible major ${cur.version} vs ${version}`); if (!cur || cmp(version, cur.version) > 0) this.mods.set(name, { version, instance }); return this.mods.get(name).instance; }
  get(name) { const m = this.mods.get(name); if (!m) throw new Error('shared module not provided: ' + name); return m.instance; }
}
const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
export class Host {
  constructor({ importer = u => import(u), shared = new Shared() } = {}) { this.importer = importer; this.shared = shared; this.remotes = new Map(); this.bus = new EventTarget(); this.mounted = new Map(); }
  register(name, url) { this.remotes.set(name, { url, mod: null }); }
  async load(name) { const r = this.remotes.get(name); if (!r) throw new Error('unknown remote ' + name); if (!r.mod) { try { r.mod = await this.importer(r.url); } catch (e) { throw new Error(`remote ${name} failed to load: ${e.message}`); } if (typeof r.mod.mount !== 'function') throw new Error(`remote ${name} does not expose mount()`); } return r.mod; }
  // Failure isolation: a broken remote renders a fallback instead of taking down the shell.
  async mount(name, el) { try { const m = await this.load(name); const ctx = { shared: this.shared, emit: (t, d) => this.bus.dispatchEvent(new CustomEvent(t, { detail: d })), on: (t, f) => this.bus.addEventListener(t, e => f(e.detail)) }; this.mounted.set(name, await m.mount(el, ctx)); return true; } catch (e) { if (el) el.textContent = `⚠ ${name} is unavailable (${e.message})`; return false; } }
}
