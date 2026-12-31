// Stars off by default: the visitor turns them on with the header's stars
// button. Inlined in the <head>, like motion.js, so <html data-hide-stars> is
// there before the first paint. It is separate from data-stars="off", which
// belongs to pages that never have stars (<PageLayout stars={false}>).
;(function () {
  const STORAGE_KEY = 'stars'
  const root = document.documentElement
  let hidden = true // also the choice for this page view when storage fails

  // Storage can throw (blocked cookies, some private modes). Then the stars
  // stay hidden and the button only changes them for this page view.
  try {
    hidden = localStorage.getItem(STORAGE_KEY) !== 'on'
  } catch {}

  function apply() {
    root.toggleAttribute('data-hide-stars', hidden)
    document.dispatchEvent(new CustomEvent('stars:change'))
  }

  function set(hide) {
    hidden = hide
    try {
      if (hide) localStorage.removeItem(STORAGE_KEY)
      else localStorage.setItem(STORAGE_KEY, 'on')
    } catch {}
    apply()
  }

  window.__stars = { hidden: () => hidden, set }

  apply()
  // Changed in another tab (key is null when the whole storage is cleared,
  // which means the default: hidden).
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return
    hidden = event.key === null || event.newValue !== 'on'
    apply()
  })
  document.addEventListener('astro:before-swap', (event) => {
    event.newDocument.documentElement.toggleAttribute('data-hide-stars', hidden)
  })
})()
