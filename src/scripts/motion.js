// Reduced motion: the OS setting, unless the visitor overrides it with the
// header's motion button. Inlined in the <head>, like theme.js, so
// <html data-motion="reduce|full"> is set before the first paint. Styles key
// off that attribute and scripts read it through src/lib/motion.ts, never the
// media query directly, so the button reaches everything.
//
// One thing it can't turn back on: Astro's ClientRouter stops its page
// transitions under the OS media query with !important, so with the OS asking
// for reduced motion, pages cut even after the visitor turns motion on.
;(function () {
  const STORAGE_KEY = 'motion'
  const os = window.matchMedia('(prefers-reduced-motion: reduce)')
  const root = document.documentElement

  // Storage can throw (blocked cookies, some private modes): fall back to the OS setting.
  const storage = {
    get() {
      try {
        return localStorage.getItem(STORAGE_KEY)
      } catch {
        return null
      }
    },
    set(value) {
      try {
        if (value === null) localStorage.removeItem(STORAGE_KEY)
        else localStorage.setItem(STORAGE_KEY, value)
      } catch {}
    },
  }
  let fallback = null // the choice for this page view when storage fails

  function resolve() {
    const pref = storage.get() ?? fallback
    if (pref === 'reduce' || pref === 'full') return pref
    return os.matches ? 'reduce' : 'full'
  }

  function update() {
    const before = root.dataset.motion
    root.dataset.motion = resolve()
    if (!before || before === root.dataset.motion) return
    // Turned back on mid-page: entrance animations stay done instead of replaying.
    if (root.dataset.motion === 'full') root.dataset.motionResumed = ''
    document.dispatchEvent(new CustomEvent('motion:change', { detail: root.dataset.motion }))
  }

  function set(pref) {
    fallback = pref
    // Choosing what the OS already asks for drops the override, so a later OS change still applies.
    storage.set((pref === 'reduce') === os.matches ? null : pref)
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
