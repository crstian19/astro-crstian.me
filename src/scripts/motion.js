// Reduced motion: the OS setting, unless the visitor overrides it with the
// header's motion button. Inlined in the <head>, like theme.js, so
// <html data-motion="reduce|full"> is set before the first paint. Styles key
// off that attribute and scripts read it through src/lib/motion.ts, never the
// media query directly, so the button reaches everything.
;(function () {
  const STORAGE_KEY = 'motion'
  const os = window.matchMedia('(prefers-reduced-motion: reduce)')
  const root = document.documentElement

  function stored() {
    const pref = localStorage.getItem(STORAGE_KEY)
    return pref === 'reduce' || pref === 'full' ? pref : null
  }

  function resolve() {
    return stored() ?? (os.matches ? 'reduce' : 'full')
  }

  function update() {
    const before = root.dataset.motion
    root.dataset.motion = resolve()
    if (before && before !== root.dataset.motion) {
      document.dispatchEvent(new CustomEvent('motion:change', { detail: root.dataset.motion }))
    }
  }

  function set(pref) {
    // Choosing what the OS already asks for drops the override, so a later OS change still applies.
    if ((pref === 'reduce') === os.matches) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, pref)
    update()
  }

  window.__motion = { get: resolve, set }

  update()
  os.addEventListener('change', update)
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) update()
  })
  document.addEventListener('astro:before-swap', (event) => {
    event.newDocument.documentElement.dataset.motion = resolve()
  })
})()
