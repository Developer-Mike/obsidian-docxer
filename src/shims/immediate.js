// Drop-in replacement for the npm "immediate" package: a microtask scheduler
// without the legacy <script onreadystatechange> fallback.
//
// Pulled in via the `immediate` esbuild alias because jszip's prebuilt dist
// bundles the original package, which creates script elements at runtime.
//
// Plain CommonJS on purpose: `require("immediate")` must return the function
// itself, which is what `lie` (jszip's Promise fallback) expects.
const queue = []
let scheduled = false

function drain() {
  scheduled = false
  const jobs = queue.slice()
  queue.length = 0
  for (const job of jobs) job()
}

/**
 * @param {() => void} task
 * @returns {void}
 */
function immediate(task) {
  queue.push(task)
  if (scheduled) return
  scheduled = true
  queueMicrotask(drain)
}

module.exports = immediate
module.exports.default = immediate
