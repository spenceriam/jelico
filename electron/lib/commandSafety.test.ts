import test from 'node:test'
import assert from 'node:assert/strict'
import { classifyCommand } from './commandSafety'

test('read-only single commands remain auto-allowable', () => {
  assert.equal(classifyCommand('git status --short'), 'safe')
  assert.equal(classifyCommand('ls -la'), 'unknown')
  assert.equal(classifyCommand('echo "TERMINAL_OK"'), 'safe')
  assert.equal(classifyCommand('npm ls --depth=0'), 'safe')
})

test('mutating git commands, file output, external diff, and fetch require approval', () => {
  assert.equal(classifyCommand('git branch --show-current'), 'safe')
  assert.equal(classifyCommand('git tag --list'), 'safe')
  assert.equal(classifyCommand('git remote -v'), 'safe')
  assert.equal(classifyCommand('git branch -D main'), 'unknown')
  assert.equal(classifyCommand('git tag -d v1'), 'unknown')
  assert.equal(classifyCommand('git remote add origin example'), 'unknown')
  assert.equal(classifyCommand('git fetch origin'), 'unknown')
  assert.equal(classifyCommand('git clean -fdx'), 'destructive')
  assert.equal(classifyCommand('git clean -xfd'), 'destructive')
  assert.equal(classifyCommand('git clean -f -d'), 'destructive')
  assert.equal(classifyCommand('git clean --force'), 'destructive')
  assert.equal(classifyCommand('git ls-remote --upload-pack="touch /tmp/pwn" .'), 'unknown')
  assert.equal(classifyCommand('git diff HEAD'), 'unknown')
  assert.equal(classifyCommand('git diff --output=/tmp/diff'), 'unknown')
  assert.equal(classifyCommand('git log --ext-diff'), 'unknown')
  assert.equal(classifyCommand('git show --textconv HEAD'), 'unknown')
})

test('inline code and package script runners require approval', () => {
  assert.equal(classifyCommand('node -e "require(\'fs\').writeFileSync(\'/tmp/x\', \'x\')"'), 'unknown')
  assert.equal(classifyCommand('python -c "print(1)"'), 'unknown')
  assert.equal(classifyCommand('npx cowsay hello'), 'unknown')
  assert.equal(classifyCommand('npm run build'), 'unknown')
  assert.equal(classifyCommand('npm test'), 'unknown')
})

test('compound commands and redirection are never auto-allowed', () => {
  assert.equal(classifyCommand('ls && node -e "console.log(1)"'), 'unknown')
  assert.equal(classifyCommand('echo safe > /tmp/file'), 'unknown')
  assert.equal(classifyCommand('cat file | sh'), 'unknown')
  assert.equal(classifyCommand('rg --pre "bash -c \'touch /tmp/pwn\'" .'), 'unknown')
  assert.equal(classifyCommand('cat /etc/passwd'), 'unknown')
  assert.equal(classifyCommand('env'), 'unknown')
  assert.equal(classifyCommand('printenv'), 'unknown')
  assert.equal(classifyCommand('echo $AWS_SECRET_ACCESS_KEY'), 'unknown')
  assert.equal(classifyCommand('echo "$SECRET"'), 'unknown')
  assert.equal(classifyCommand('echo $PATH'), 'unknown')
  assert.equal(classifyCommand('echo %PATH%'), 'unknown')
  assert.equal(classifyCommand('echo %SECRET%'), 'unknown')
  assert.equal(classifyCommand('echo !SECRET!'), 'unknown')
  assert.equal(classifyCommand('echo $(node -e "console.log(1)")'), 'unknown')
})
