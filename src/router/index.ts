import { createRouter, createWebHistory } from 'vue-router'

import { installRouterGuards, routes, scrollBehavior } from './routes'

// The first navigation finishes before the app mounts over the pre-rendered
// page (main.ts), so its scroll waits for the mount: an anchor found on the
// pre-rendered page is gone by then.
let resolveAppMounted = (): void => {}
const appMounted = new Promise<void>((resolve) => (resolveAppMounted = resolve))
export const markAppMounted = (): void => resolveAppMounted()

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: async (to, from, savedPosition) => {
    await appMounted
    return scrollBehavior(to, from, savedPosition)
  },
})

installRouterGuards(router)

export default router
