/**
 * Permission Checker Service
 * Bridges main process tool execution with renderer permission dialogs
 */

import { BrowserWindow, ipcMain } from 'electron'
import { permissionDb } from './database.js'
import { canSubAgentMutate } from '../lib/modeCapabilities'
import { classifyCommand } from '../lib/commandSafety'
import type { AgentMode } from '../lib/modes'

export { classifyCommand, addSafePattern, addDestructivePattern } from '../lib/commandSafety'

// Types
export type PermissionAction = 'allow_always' | 'allow_once' | 'deny'
export type PermissionScope = 'once' | 'session' | 'conversation' | 'workspace' | 'deny'
export type ActionType = 'read' | 'write' | 'delete' | 'execute' | 'web' | 'spawn'

interface PendingRequest {
  id: string
  request: PermissionRequest
  resolve: (result: { permission: PermissionAction; remembered: boolean }) => void
  reject: (error: Error) => void
}

interface PermissionRequest {
  toolName: string
  channelId?: string
  ownerAgentId?: string
  toolCallId?: string
  action: string
  description: string
  preview?: string
  workspaceId?: string
  conversationId?: string
}

// Session-scoped permissions (cleared on app restart)
const sessionPermissions = new Map<string, PermissionAction>()

// Pending permission requests awaiting user response
const pendingRequests = new Map<string, PendingRequest>()

// Global "allow all" flag for this session
let allowAllSession = false
let permissionWindow: BrowserWindow | null = null

export function setPermissionWindow(window: BrowserWindow | null): void {
  permissionWindow = window
}

/**
 * Classify an action type
 */
export function classifyAction(toolName: string, args: Record<string, unknown>): {
  type: ActionType
  description: string
  isDestructive: boolean
} {
  switch (toolName) {
    case 'read_file':
    case 'list_directory':
    case 'search_files':
    case 'search_content':
      return { type: 'read', description: `Read: ${args.path || args.pattern || 'file'}`, isDestructive: false }

    case 'write_file':
      return { type: 'write', description: `Write to: ${args.path}`, isDestructive: true }

    case 'create_artifact':
    case 'update_artifact':
      return { type: 'write', description: `Create/update artifact: ${args.title || args.id}`, isDestructive: false }

    case 'artifact_test':
      return { type: 'read', description: `Artifact test action: ${args.action || 'unknown'}`, isDestructive: false }

    case 'execute_command': {
      const cmd = String(args.command || '')
      const classification = classifyCommand(cmd)
      return {
        type: 'execute',
        description: `Run: ${cmd}${args.cwd ? ` (in ${String(args.cwd)})` : ''}`,
        isDestructive: classification === 'destructive',
      }
    }

    case 'execute_script':
      return { type: 'execute', description: 'Execute Node.js script in sandbox', isDestructive: true }

    case 'web_search':
    case 'web_fetch':
      return { type: 'web', description: `Web: ${args.query || args.url}`, isDestructive: false }

    case 'spawn_agent': {
      const requestedMode = typeof args.mode === 'string' ? args.mode as AgentMode : 'auto'
      const mutating = canSubAgentMutate(requestedMode)
      return {
        type: 'spawn',
        description: `Spawn agent (${requestedMode})`,
        isDestructive: mutating,
      }
    }

    default:
      return { type: 'execute', description: `${toolName}`, isDestructive: false }
  }
}

/** Canonical action key shared by permission checks and requests. */
export function getPermissionAction(toolName: string, args: Record<string, unknown>): string {
  return classifyAction(toolName, args).description
}

/**
 * Generate a cache key for session permissions
 * Now includes conversationId for conversation-scoped permissions
 */
function getSessionKey(toolName: string, action: string, workspaceId?: string, conversationId?: string): string {
  return JSON.stringify([toolName, action, workspaceId ?? null, conversationId ?? null])
}

/**
 * Get session lookup keys for permission checking
 * Checks: exact match first, then conversation-scoped, then workspace-scoped
 */
function getSessionLookupKeys(toolName: string, action: string, workspaceId?: string, conversationId?: string): string[] {
  const keys: string[] = []
  
  // 1. Exact match with conversation scope (highest priority)
  if (conversationId) {
    keys.push(getSessionKey(toolName, action, workspaceId, conversationId))
  }
  
  // 2. Workspace app-session match, or no-workspace match only without a conversation
  if (workspaceId || !conversationId) {
    keys.push(getSessionKey(toolName, action, workspaceId))
  }

  return keys
}

/**
 * Check if an action is allowed without prompting
 * Now supports conversation-scoped permissions (Issue #57)
 */
export async function checkPermission(
  toolName: string,
  args: Record<string, unknown>,
  workspaceId?: string,
  conversationId?: string
): Promise<{ allowed: boolean; reason?: string }> {
  const { type, description, isDestructive } = classifyAction(toolName, args)
  const sessionKeys = getSessionLookupKeys(toolName, description, workspaceId, conversationId)

  // DENY rules always win, including over Allow All and safe-command classification.
  for (const sessionKey of sessionKeys) {
    if (sessionPermissions.get(sessionKey) === 'deny') {
      return { allowed: false, reason: 'session_denied' }
    }
  }
  const dbPermission = await permissionDb.checkPermission(toolName, description, workspaceId)
  if (dbPermission === 'deny') {
    return { allowed: false, reason: 'db_denied' }
  }

  if (allowAllSession) {
    return { allowed: true, reason: 'session_allow_all' }
  }

  if (!isDestructive && (type === 'read' || type === 'web' || type === 'spawn')) {
    return { allowed: true, reason: 'auto_allow_safe' }
  }

  if (toolName === 'execute_command') {
    const cmd = String(args.command || '')
    if (classifyCommand(cmd) === 'safe') {
      return { allowed: true, reason: 'safe_command' }
    }
  }

  if (toolName === 'create_artifact' || toolName === 'update_artifact' || toolName === 'artifact_test') {
    return { allowed: true, reason: 'artifact_safe' }
  }

  for (const sessionKey of sessionKeys) {
    if (sessionPermissions.get(sessionKey) === 'allow_always') {
      return { allowed: true, reason: 'session_permission' }
    }
  }
  if (dbPermission === 'allow_always') {
    return { allowed: true, reason: 'db_permission' }
  }

  return { allowed: false, reason: 'needs_approval' }
}

/**
 * Request permission from user via dialog
 */
function getPermissionWindow(): BrowserWindow | null {
  return permissionWindow && !permissionWindow.isDestroyed() ? permissionWindow : null
}

export async function requestPermission(
  request: PermissionRequest
): Promise<{ permission: PermissionAction; remembered: boolean }> {
  const mainWindow = getPermissionWindow()
  if (!mainWindow) {
    throw new Error('No window available for permission request')
  }

  const requestId = `perm-${Date.now()}-${Math.random().toString(36).slice(2)}`

  return new Promise((resolve, reject) => {
    // No timeout - wait indefinitely for user response
    // Store pending request
    pendingRequests.set(requestId, { id: requestId, request, resolve, reject })

    // Send to renderer
    mainWindow.webContents.send('permission:request', {
      requestId,
      ...request,
    })
  })
}

export function cancelPendingPermissions(channelId: string): number {
  const mainWindow = getPermissionWindow()
  let cancelled = 0
  for (const [requestId, pending] of pendingRequests.entries()) {
    if (pending.request.channelId !== channelId) continue
    pendingRequests.delete(requestId)
    pending.reject(new Error('Stream stopped by user'))
    mainWindow?.webContents.send('permission:cancel', { requestId })
    cancelled += 1
  }
  return cancelled
}

export function cancelPendingPermissionsForAgent(agentId: string): number {
  const mainWindow = getPermissionWindow()
  let cancelled = 0
  for (const [requestId, pending] of pendingRequests.entries()) {
    if (pending.request.ownerAgentId !== agentId) continue
    pendingRequests.delete(requestId)
    pending.reject(new Error('Sub-agent cancelled'))
    mainWindow?.webContents.send('permission:cancel', { requestId })
    cancelled += 1
  }
  return cancelled
}

function getOldestPendingRequest(): (PermissionRequest & { requestId: string }) | null {
  const pending = pendingRequests.values().next().value as PendingRequest | undefined
  if (!pending) return null
  return {
    requestId: pending.id,
    ...pending.request,
  }
}

/**
 * Handle permission response from renderer
 * Now supports conversation-scoped permissions (Issue #57)
 */
export function handlePermissionResponse(
  requestId: string,
  permission: PermissionAction,
  remember: boolean,
  scope: PermissionScope = 'session'
) {
  const validPermissions: PermissionAction[] = ['allow_once', 'allow_always', 'deny']
  const validScopes: PermissionScope[] = ['once', 'session', 'conversation', 'workspace', 'deny']
  if (!validPermissions.includes(permission) || typeof remember !== 'boolean' || !validScopes.includes(scope)) {
    return false
  }

  const pending = pendingRequests.get(requestId)
  if (!pending) {
    console.warn('[PermissionChecker] Unknown request ID:', requestId)
    return false
  }

  pendingRequests.delete(requestId)

  // Grant metadata always comes from the trusted pending request, never the renderer payload.
  const { toolName, action, workspaceId, conversationId } = pending.request
  if (remember && toolName !== 'execute_script' && (permission === 'allow_once' || permission === 'allow_always')) {
    let sessionKey: string | null = null
    if (scope === 'conversation' && conversationId) {
      sessionKey = getSessionKey(toolName, action, workspaceId, conversationId)
    } else if (scope === 'workspace' && workspaceId) {
      sessionKey = getSessionKey(toolName, action, workspaceId)
    } else if (scope === 'session') {
      sessionKey = getSessionKey(toolName, action, workspaceId, workspaceId ? undefined : conversationId)
    }

    if (sessionKey) {
      sessionPermissions.set(sessionKey, 'allow_always')
    }
  }

  pending.resolve({ permission, remembered: remember })
  return true
}

/**
 * Set global "allow all" for this session
 */
export function setAllowAllSession(allow: boolean) {
  allowAllSession = allow
  if (!allow) {
    // Clear session permissions when disabling
    sessionPermissions.clear()
  }
}

/**
 * Get current "allow all" status
 */
export function getAllowAllSession(): boolean {
  return allowAllSession
}

/**
 * Clear all session permissions
 */
export function clearSessionPermissions() {
  sessionPermissions.clear()
}

/**
 * Get session permissions for UI display
 */
export function getSessionPermissions(): Array<{ key: string; permission: PermissionAction }> {
  return Array.from(sessionPermissions.entries()).map(([key, permission]) => ({
    key,
    permission,
  }))
}

// Register IPC handler for permission responses
ipcMain.handle('permission:respond', async (_, data: {
  requestId: string
  permission: PermissionAction
  remember: boolean
  scope?: PermissionScope
}) => {
  const accepted = handlePermissionResponse(
    data.requestId,
    data.permission,
    data.remember,
    data.scope
  )
  return accepted
    ? { success: true }
    : { success: false, error: 'Permission request no longer exists' }
})

// Get/set allow all session
ipcMain.handle('permission:getAllowAll', () => allowAllSession)
ipcMain.handle('permission:setAllowAll', (_, allow: boolean) => {
  setAllowAllSession(allow)
  return { success: true }
})
ipcMain.handle('permission:getPending', () => getOldestPendingRequest())

// Get session permissions
ipcMain.handle('permission:getSessionPermissions', () => getSessionPermissions())
ipcMain.handle('permission:clearSessionPermissions', () => {
  clearSessionPermissions()
  return { success: true }
})
