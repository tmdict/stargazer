import { createApp, type Component, type Plugin } from 'vue'

const mounted: (() => void)[] = []

// Mounts a root component on a new element of the page, with the plugins given.
export function mountInPage(root: Component, ...plugins: Plugin[]): void {
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp(root)
  for (const plugin of plugins) app.use(plugin)
  app.mount(host)
  mounted.push(() => {
    app.unmount()
    host.remove()
  })
}

// Takes down everything mounted, for a test's afterEach.
export function unmountAll(): void {
  for (const drop of mounted.splice(0)) drop()
}
