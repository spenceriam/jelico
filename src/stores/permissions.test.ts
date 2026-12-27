import test, { beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { usePermissionStore, type MainProcessRequest } from './permissions'
import { useToastStore } from './toasts'

function createRequest(requestId: string, overrides: Partial<MainProcessRequest> = {}): MainProcessRequest {
  return {
    requestId,
    toolName: 'execute_command',
    action: 'Run: npm run test:targeted',
    description: 'The AI wants to run this command.',
    workspaceId: '/workspace/jelico',
    conversationId: 'conversation-a',
    ...overrides,
  }
}

let respondPayload: Record<string, unknown> | null
let createInputs: Array<Record<string, unknown>>
let pendingRequest: MainProcessRequest | null
let respondResult: { success: boolean; error?: string }
let permissionRequestListener: ((request: MainProcessRequest) => void) | null
let permissionCancelListener: ((data: { requestId: string }) => void) | null

beforeEach(() => {
  respondPayload = null
  createInputs = []
  pendingRequest = null
  respondResult = { success: true }
  permissionRequestListener = null
  permissionCancelListener = null
  usePermissionStore.setState({
    permissions: [],
    pendingRequest: null,
    mainProcessRequest: null,
    mainProcessRequests: [],
    allowAllSession: false,
    sessionPermissions: [],
    isLoading: false,
  })
  Object.assign(globalThis, {
    window: {
      jelico: {
        permissions: {
          respond: async (payload: Record<string, unknown>) => {
            respondPayload = payload
            return respondResult
          },
          create: async (input: Record<string, unknown>) => {
            createInputs.push(input)
            return {
              id: 'permission-1',
              tool_name: input.toolName,
              action_pattern: input.actionPattern,
              permission: input.permission,
              workspace_id: input.workspaceId ?? null,
              created_at: 1,
              updated_at: 1,
            }
          },
          getPendingRequests: async () => pendingRequest,
          onPermissionRequest: (listener: (request: MainProcessRequest) => void) => {
            permissionRequestListener = listener
            return () => {
              permissionRequestListener = null
            }
          },
          onPermissionCancel: (listener: (data: { requestId: string }) => void) => {
            permissionCancelListener = listener
            return () => {
              permissionCancelListener = null
            }
          },
        },
      },
    },
  })
})

afterEach(() => {
  useToastStore.getState().clearToasts()
})

test('sandbox project responses never create a global persistent permission', async () => {
  const request = createRequest('sandbox-request', { workspaceId: undefined })
  usePermissionStore.getState().setMainProcessRequest(request)

  await usePermissionStore.getState().respondToMainProcess('allow_always', true, request.requestId)

  assert.equal(createInputs.length, 0)
  assert.equal(respondPayload?.scope, 'session')
  assert.equal(usePermissionStore.getState().mainProcessRequests.length, 0)
})

test('script responses are one-request-only even if a remembered scope is requested', async () => {
  const request = createRequest('script-request', {
    toolName: 'execute_script',
    action: 'Execute Node.js script in sandbox',
  })
  usePermissionStore.getState().setMainProcessRequest(request)

  await usePermissionStore.getState().respondToMainProcess('allow_always', true, request.requestId)

  assert.equal(createInputs.length, 0)
  assert.equal(respondPayload?.scope, 'once')
})

test('workspace project responses persist the full exact action only in that workspace', async () => {
  const fullAction = `Run: npm run verify -- ${'x'.repeat(80)}`
  const request = createRequest('workspace-request', { action: fullAction })
  usePermissionStore.getState().setMainProcessRequest(request)

  await usePermissionStore.getState().respondToMainProcess('allow_always', true, request.requestId)

  assert.equal(createInputs.length, 1)
  assert.equal(createInputs[0].actionPattern, fullAction)
  assert.equal(createInputs[0].workspaceId, '/workspace/jelico')
  assert.equal(respondPayload?.scope, 'workspace')
})

test('session responses use app-session scope instead of conversation scope', async () => {
  const request = createRequest('session-request')
  usePermissionStore.getState().setMainProcessRequest(request)

  await usePermissionStore.getState().respondToMainProcess('allow_once', true, request.requestId)

  assert.equal(respondPayload?.scope, 'session')
  assert.equal(respondPayload?.conversationId, 'conversation-a')
  assert.equal(createInputs.length, 0)
})

test('pending refresh preserves FIFO order for existing requests', async () => {
  const first = createRequest('first')
  const second = createRequest('second')
  const third = createRequest('third')
  for (const request of [first, second, third]) {
    usePermissionStore.getState().setMainProcessRequest(request)
  }
  pendingRequest = second

  await usePermissionStore.getState().respondToMainProcess('allow_once', false, first.requestId)

  assert.deepEqual(
    usePermissionStore.getState().mainProcessRequests.map((request) => request.requestId),
    ['second', 'third']
  )

  usePermissionStore.getState().setMainProcessRequest({ ...second, description: 'Updated' }, true)
  assert.deepEqual(
    usePermissionStore.getState().mainProcessRequests.map((request) => request.requestId),
    ['second', 'third']
  )
})

test('startup hydration prepends the oldest request when a newer push arrives first', async () => {
  const oldest = createRequest('oldest')
  const newer = createRequest('newer')
  pendingRequest = oldest
  const cleanup = usePermissionStore.getState().setupMainProcessListener()

  permissionRequestListener?.(newer)
  await Promise.resolve()
  await Promise.resolve()

  assert.deepEqual(
    usePermissionStore.getState().mainProcessRequests.map((request) => request.requestId),
    ['oldest', 'newer']
  )
  cleanup()
})

test('stopped requests are removed without disturbing later approvals', () => {
  const stopped = createRequest('stopped')
  const later = createRequest('later')
  for (const request of [stopped, later]) {
    usePermissionStore.getState().setMainProcessRequest(request)
  }
  const cleanup = usePermissionStore.getState().setupMainProcessListener()

  permissionCancelListener?.({ requestId: 'stopped' })

  assert.deepEqual(
    usePermissionStore.getState().mainProcessRequests.map((request) => request.requestId),
    ['later']
  )
  cleanup()
})

test('stale responses are removed without reordering later requests', async () => {
  const stale = createRequest('stale')
  const second = createRequest('second')
  const third = createRequest('third')
  for (const request of [stale, second, third]) {
    usePermissionStore.getState().setMainProcessRequest(request)
  }
  respondResult = { success: false, error: 'Permission request no longer exists' }
  pendingRequest = second

  await assert.rejects(
    usePermissionStore.getState().respondToMainProcess('allow_once', false, stale.requestId),
    /no longer exists/
  )

  assert.deepEqual(
    usePermissionStore.getState().mainProcessRequests.map((request) => request.requestId),
    ['second', 'third']
  )
})
