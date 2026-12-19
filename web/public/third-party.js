// The Google tag (gtag.js): GA4 only, no Tag Manager. Shared by every page; loaded async, as nothing
// waits for it. It never loads on localhost, and elsewhere only once the page has loaded and is idle
// (at most 4 s later), so it never competes with the first render.
// (The web fonts are self-hosted: see src/fonts.css.)
;(function () {
  var host = location.hostname
  if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '') return

  function loadAnalytics() {
    var g = document.createElement('script')
    g.async = true
    g.src = 'https://www.googletagmanager.com/gtag/js?id=G-TWHQ9H3BBQ'
    document.head.appendChild(g)
    window.dataLayer = window.dataLayer || []
    window.gtag = function () {
      window.dataLayer.push(arguments)
    }
    window.gtag('js', new Date())
    window.gtag('config', 'G-TWHQ9H3BBQ')
  }
  function whenIdle() {
    if (window.requestIdleCallback) window.requestIdleCallback(loadAnalytics, { timeout: 4000 })
    else setTimeout(loadAnalytics, 1)
  }
  if (document.readyState === 'complete') whenIdle()
  else window.addEventListener('load', whenIdle, { once: true })
})()
