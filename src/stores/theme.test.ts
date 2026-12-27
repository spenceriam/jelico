import test from 'node:test'
import assert from 'node:assert/strict'
import { COLOR_THEMES, useThemeStore } from './theme'

test('theme updates keep effectiveMode and activeTheme reactive', () => {
  Object.assign(globalThis, {
    localStorage: {
      getItem: () => null,
      setItem: () => undefined,
    },
    document: {
      documentElement: {
        style: { setProperty: () => undefined },
        classList: { add: () => undefined, remove: () => undefined },
      },
    },
  })

  const store = useThemeStore.getState()
  store.setMode('light')
  assert.equal(useThemeStore.getState().effectiveMode, 'light')

  const nextTheme = COLOR_THEMES[1]
  store.setColorTheme(nextTheme.id)
  assert.equal(useThemeStore.getState().activeTheme.id, nextTheme.id)

  store.setMode('dark')
  assert.equal(useThemeStore.getState().effectiveMode, 'dark')
})
