import test from 'node:test'
import assert from 'node:assert/strict'

test('sidebar collapse persists through the UI store', async () => {
  const values = new Map<string, string>()
  Object.assign(globalThis, {
    localStorage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    },
  })

  const { useUIStore } = await import('./ui')
  const store = useUIStore.getState()
  store.toggleSidebar()

  assert.equal(useUIStore.getState().sidebarCollapsed, true)
  assert.equal(values.get('jelico:sidebarCollapsed'), 'true')

  store.toggleSidebar()
  assert.equal(useUIStore.getState().sidebarCollapsed, false)
  assert.equal(values.get('jelico:sidebarCollapsed'), 'false')
})
