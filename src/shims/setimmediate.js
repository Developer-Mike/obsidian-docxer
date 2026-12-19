// Drop-in replacement for the npm "setimmediate" package.
//
// Pulled in via the `setimmediate` esbuild alias because jszip's prebuilt dist
// bundles the original package, which creates script elements at runtime.
//
// jszip uses the bare global `setImmediate` to yield between chunks
// (utils.delay, used by DataWorker/StreamHelper), so this has to stay a
// *macrotask* scheduler. MessageChannel mirrors what the original package does
// in browsers, without the legacy <script onreadystatechange> fallback.
// A global setImmediate, if already present, is left untouched.
const g = window

if (typeof g.setImmediate !== "function") {
  const pending = new Map()
  let nextId = 1
  let schedule

  if (typeof g.MessageChannel === "function") {
    const channel = new g.MessageChannel()
    channel.port1.onmessage = (event) => {
      const job = pending.get(event.data)
      if (job) job()
    }
    schedule = (id) => channel.port2.postMessage(id)
  } else {
    schedule = (id) => {
      window.setTimeout(() => {
        const job = pending.get(id)
        if (job) job()
      }, 0)
    }
  }

  g.setImmediate = (callback, ...args) => {
    const id = nextId++
    pending.set(id, () => {
      pending.delete(id)
      callback(...args)
    })
    schedule(id)
    return id
  }

  g.clearImmediate = (id) => {
    pending.delete(id)
  }
}
