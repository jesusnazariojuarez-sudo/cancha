import { clientsClaim } from 'workbox-core'
import { createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

self.skipWaiting()
clientsClaim()
precacheAndRoute(self.__WB_MANIFEST)

const appShell = createHandlerBoundToURL('/index.html')
registerRoute(new NavigationRoute(appShell, {
  denylist: [/^\/functions\//, /^\/rest\//, /\/[^/?]+\.[^/]+$/],
}))
