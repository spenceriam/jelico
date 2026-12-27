import test from 'node:test'
import assert from 'node:assert/strict'
import {
  ARTIFACT_TYPES,
  extensionForKind,
  extensionForLanguage,
  isArtifactTypeValue,
  kindForPath,
  labelForLanguage,
  mimeForExtension,
} from './fileTypes'

test('kindForPath maps known extensions to artifact kinds', () => {
  assert.equal(kindForPath('/tmp/report.html'), 'html')
  assert.equal(kindForPath('notes.md'), 'document')
  assert.equal(kindForPath('src/main.ts'), 'code')
  assert.equal(kindForPath('logo.svg'), 'svg')
  assert.equal(kindForPath('diagram.mmd'), 'mermaid')
})

test('kindForPath returns null for unknown or extensionless paths', () => {
  assert.equal(kindForPath('archive.xyz'), null)
  assert.equal(kindForPath('README'), null)
})

test('extensionForKind resolves kinds and language aliases', () => {
  assert.equal(extensionForKind('html'), 'html')
  assert.equal(extensionForKind('document'), 'md')
  assert.equal(extensionForKind('markdown'), 'md')
  assert.equal(extensionForKind('typescript'), 'ts')
  assert.equal(extensionForKind('code'), 'txt')
})

test('extensionForLanguage has no kind fallback', () => {
  assert.equal(extensionForLanguage('tsx'), 'tsx')
  assert.equal(extensionForLanguage('document'), null)
  assert.equal(extensionForLanguage(null), null)
})

test('mimeForExtension accepts extensions with or without a dot', () => {
  assert.equal(mimeForExtension('md'), 'text/markdown')
  assert.equal(mimeForExtension('.md'), 'text/markdown')
  assert.equal(mimeForExtension('html'), 'text/html')
})

test('labels preserve the bash/shell compatibility shim', () => {
  assert.equal(labelForLanguage('bash'), 'Bash')
  assert.equal(labelForLanguage('sh'), 'Shell')
  assert.equal(labelForLanguage('tsx'), 'TypeScript React')
})

test('isArtifactTypeValue guards the artifact union', () => {
  for (const type of ARTIFACT_TYPES) {
    assert.equal(isArtifactTypeValue(type), true)
  }
  assert.equal(isArtifactTypeValue('pdf'), false)
  assert.equal(isArtifactTypeValue(42), false)
})
