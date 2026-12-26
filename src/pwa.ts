// Keep the application shell version-coherent and available offline.
// The service worker updates independently of the HTTP cache. Only reload
// once its replacement controls the page and the game can safely be saved.
let updateReady = false
let started = false
const listeners = new Set<() => void>()

export const hasPwaUpdate = () => updateReady
export const subscribePwaUpdate = (listener: () => void) => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function registerPwa() {
  if (started || !import.meta.env.PROD || !('serviceWorker' in navigator)) return
  started = true
  const serviceWorker = navigator.serviceWorker
  let controller = serviceWorker.controller
  let registration: ServiceWorkerRegistration | undefined
  let checking = false

  const detectReplacement = () => {
    const next = serviceWorker.controller
    if (!next) return
    const replaced = controller !== null && controller !== next
    controller = next
    if (!replaced || updateReady) return
    updateReady = true
    listeners.forEach(listener => listener())
  }

  serviceWorker.addEventListener('controllerchange', detectReplacement)
  async function check() {
    detectReplacement()
    if (!registration || checking || !navigator.onLine || document.hidden) return
    checking = true
    try {
      await registration.update()
    } catch {
      // Being offline or having an interrupted deploy must not break play.
    } finally {
      checking = false
    }
  }

  const base = import.meta.env.BASE_URL
  void serviceWorker.register(base + 'sw.js', {
    scope: base,
    updateViaCache: 'none',
  }).then(reg => {
    registration = reg
    void check()
  }).catch(() => {
    // The game remains playable even if install or registration fails.
  })

  window.addEventListener('pageshow', () => void check())
  window.addEventListener('focus', () => void check())
  window.addEventListener('online', () => void check())
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void check()
  })
  window.setInterval(() => void check(), 60_000)
}
