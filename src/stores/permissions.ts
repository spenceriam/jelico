import { create } from 'zustand'
import { useToastStore } from './toasts'

export type PermissionAction = 'allow_always' | 'allow_once' | 'deny'

export interface Permission {
  id: string
  toolName: string
  actionPattern: string
  permission: PermissionAction
  workspaceId: string | null
  createdAt: number
  updatedAt: number
}

// Convert database row to store format
function rowToPermission(row: PermissionRecord): Permission {
  return {
    id: row.id,
    toolName: row.tool_name,
    actionPattern: row.action_pattern,
    permission: row.permission,
    workspaceId: row.workspace_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function getRememberedActionPattern(_toolName: string, action: string): string {
  return action
}

// Permission request from main process (tool execution)
export interface MainProcessRequest {
  requestId: string
  toolName: string
  toolCallId?: string
  action: string
  description: string
  preview?: string
  workspaceId?: string
  conversationId?: string
}

interface PendingRequest {
  id: string
  toolName: string
  action: string
  description: string
  preview?: string
  workspaceId?: string
  resolve: (result: { permission: PermissionAction; remembered: boolean }) => void
}

interface PermissionStore {
  permissions: Permission[]
  pendingRequest: PendingRequest | null
  mainProcessRequest: MainProcessRequest | null
  /** Full FIFO queue; mainProcessRequest is always requests[0]. */
  mainProcessRequests: MainProcessRequest[]
  allowAllSession: boolean
  sessionPermissions: Array<{ key: string; permission: PermissionAction }>
  isLoading: boolean

  // Actions
  loadPermissions: (workspaceId?: string) => Promise<void>
  checkPermission: (toolName: string, action: string, workspaceId?: string) => Promise<PermissionAction | null>
  requestPermission: (toolName: string, action: string, description: string, workspaceId?: string) => Promise<{ permission: PermissionAction; remembered: boolean }>
  grantPermission: (permission: PermissionAction, remember: boolean) => Promise<void>
  createPermission: (permission: {
    toolName: string
    actionPattern: string
    permission: PermissionAction
    workspaceId?: string
  }) => Promise<Permission>
  deletePermission: (id: string) => Promise<void>
  clearOncePermissions: () => Promise<void>
  // Main process permission handling
  setMainProcessRequest: (request: MainProcessRequest | null, prepend?: boolean) => void
  respondToMainProcess: (permission: PermissionAction, remember: boolean, requestId?: string) => Promise<void>
  // Session settings
  loadAllowAllSession: () => Promise<void>
  setAllowAllSession: (allow: boolean) => Promise<void>
  loadSessionPermissions: () => Promise<void>
  clearSessionPermissions: () => Promise<void>
  // Listener setup
  setupMainProcessListener: () => () => void
}

const permissionResponsesInFlight = new Set<string>()

export const usePermissionStore = create<PermissionStore>((set, get) => ({
  permissions: [],
  pendingRequest: null,
  mainProcessRequest: null,
  mainProcessRequests: [],
  allowAllSession: false,
  sessionPermissions: [],
  isLoading: false,

  loadPermissions: async (workspaceId) => {
    set({ isLoading: true })
    try {
      const rows = await window.jelico.permissions.list(workspaceId)
      set({ permissions: rows.map(rowToPermission), isLoading: false })
    } catch (error) {
      console.error('Failed to load permissions:', error)
      set({ isLoading: false })
    }
  },

  checkPermission: async (toolName, action, workspaceId) => {
    try {
      return await window.jelico.permissions.check(toolName, action, workspaceId)
    } catch (error) {
      console.error('Failed to check permission:', error)
      return null
    }
  },

  requestPermission: (toolName, action, description, workspaceId) => {
    return new Promise((resolve) => {
      const id = crypto.randomUUID()
      set({
        pendingRequest: {
          id,
          toolName,
          action,
          description,
          workspaceId,
          resolve,
        },
      })
    })
  },

  grantPermission: async (permission, remember) => {
    const { pendingRequest } = get()
    if (!pendingRequest) return

    // If remembering, save the permission
    if (remember && permission !== 'allow_once' && pendingRequest.workspaceId && pendingRequest.toolName !== 'execute_script') {
      await get().createPermission({
        toolName: pendingRequest.toolName,
        actionPattern: getRememberedActionPattern(pendingRequest.toolName, pendingRequest.action),
        permission,
        workspaceId: pendingRequest.workspaceId,
      })

      useToastStore.getState().addToast({
        variant: 'success',
        title: 'Permission remembered',
        description: 'Jelico will reuse this permission in the current project.',
      })
    }

    // Resolve the pending request
    pendingRequest.resolve({ permission, remembered: remember })
    set({ pendingRequest: null })
  },

  createPermission: async (permissionInput) => {
    try {
      const row = await window.jelico.permissions.create(permissionInput)
      const newPermission = rowToPermission(row)
      set((state) => ({
        permissions: [...state.permissions.filter(p => p.id !== newPermission.id), newPermission],
      }))
      return newPermission
    } catch (error) {
      console.error('Failed to create permission:', error)
      throw error
    }
  },

  deletePermission: async (id) => {
    try {
      await window.jelico.permissions.delete(id)
      set((state) => ({
        permissions: state.permissions.filter(p => p.id !== id),
      }))
    } catch (error) {
      console.error('Failed to delete permission:', error)
      throw error
    }
  },

  clearOncePermissions: async () => {
    try {
      await window.jelico.permissions.clearOnce()
      set((state) => ({
        permissions: state.permissions.filter(p => p.permission !== 'allow_once'),
      }))
    } catch (error) {
      console.error('Failed to clear once permissions:', error)
      throw error
    }
  },

  // Handle permission request from main process (during tool execution)
  setMainProcessRequest: (request, prepend = false) => {
    if (!request) {
      set({ mainProcessRequests: [], mainProcessRequest: null })
      return
    }
    set((state) => {
      const existingIndex = state.mainProcessRequests.findIndex((r) => r.requestId === request.requestId)
      const queue = [...state.mainProcessRequests]
      if (existingIndex >= 0) {
        queue[existingIndex] = request
      } else if (prepend) {
        queue.unshift(request)
      } else {
        queue.push(request)
      }
      return { mainProcessRequests: queue, mainProcessRequest: queue[0] ?? null }
    })
  },

  respondToMainProcess: async (permission, remember, requestId) => {
    const { mainProcessRequests } = get()
    const target = requestId
      ? mainProcessRequests.find((r) => r.requestId === requestId)
      : mainProcessRequests[0]
    if (!target) {
      throw new Error('Permission request no longer exists')
    }
    if (permissionResponsesInFlight.has(target.requestId)) {
      throw new Error('Permission response already in progress')
    }

    const removeFromQueue = () => {
      set((state) => {
        const queue = state.mainProcessRequests.filter((r) => r.requestId !== target.requestId)
        return { mainProcessRequests: queue, mainProcessRequest: queue[0] ?? null }
      })
    }

    permissionResponsesInFlight.add(target.requestId)
    try {
      const response = await window.jelico.permissions.respond({
        requestId: target.requestId,
        permission,
        remember,
        toolName: target.toolName,
        action: target.action,
        workspaceId: target.workspaceId,
        conversationId: target.conversationId,
        scope: target.toolName === 'execute_script'
          ? 'once'
          : permission === 'allow_always' && target.workspaceId
            ? 'workspace'
            : 'session',
      })
      if (response && response.success === false) {
        removeFromQueue()
        throw new Error(response.error || 'Permission response failed')
      }

      removeFromQueue()

      // Local persistence is best-effort after main has accepted the response.
      if (remember && permission !== 'allow_once' && target.workspaceId && target.toolName !== 'execute_script') {
        try {
          await get().createPermission({
            toolName: target.toolName,
            actionPattern: getRememberedActionPattern(target.toolName, target.action),
            permission,
            workspaceId: target.workspaceId,
          })

          useToastStore.getState().addToast({
            variant: 'success',
            title: 'Permission remembered',
            description: 'Jelico will reuse this permission in the current project.',
          })
        } catch (error) {
          console.error('Failed to persist permission locally:', error)
          useToastStore.getState().addToast({
            variant: 'error',
            title: 'Permission saved for this session only',
            description: 'The main process accepted the action, but local persistence failed.',
          })
        }
      }
    } catch (error) {
      console.error('Failed to respond to main process:', error)
      throw error
    } finally {
      permissionResponsesInFlight.delete(target.requestId)
      try {
        const nextRequest = await window.jelico.permissions.getPendingRequests()
        if (nextRequest) {
          get().setMainProcessRequest(nextRequest, true)
        }
      } catch (error) {
        console.error('Failed to load pending permission request:', error)
      }
    }
  },

  // Session settings
  loadAllowAllSession: async () => {
    try {
      const allow = await window.jelico.permissions.getAllowAll()
      set({ allowAllSession: allow })
    } catch (error) {
      console.error('Failed to load allow all session:', error)
    }
  },

  setAllowAllSession: async (allow) => {
    try {
      await window.jelico.permissions.setAllowAll(allow)
      set({ allowAllSession: allow })
    } catch (error) {
      console.error('Failed to set allow all session:', error)
      throw error
    }
  },

  loadSessionPermissions: async () => {
    try {
      const perms = await window.jelico.permissions.getSessionPermissions()
      set({ sessionPermissions: perms })
    } catch (error) {
      console.error('Failed to load session permissions:', error)
    }
  },

  clearSessionPermissions: async () => {
    try {
      await window.jelico.permissions.clearSessionPermissions()
      set({ sessionPermissions: [] })
    } catch (error) {
      console.error('Failed to clear session permissions:', error)
      throw error
    }
  },

  // Set up listener for permission requests from main process
  setupMainProcessListener: () => {
    const cleanup = window.jelico.permissions.onPermissionRequest((request) => {
      get().setMainProcessRequest(request)
    })
    const cleanupCancel = window.jelico.permissions.onPermissionCancel(({ requestId }) => {
      set((state) => {
        const queue = state.mainProcessRequests.filter((request) => request.requestId !== requestId)
        return { mainProcessRequests: queue, mainProcessRequest: queue[0] ?? null }
      })
    })
    void (async () => {
      try {
        const pending = await window.jelico.permissions.getPendingRequests()
        if (pending) {
          get().setMainProcessRequest(pending, true)
        }
      } catch (error) {
        console.error('Failed to load pending permission request:', error)
      }
    })()
    return () => {
      cleanup()
      cleanupCancel()
    }
  },
}))

// Tool descriptions for user-friendly display
export const TOOL_DESCRIPTIONS: Record<string, string> = {
  'file:read': 'Read files from your computer',
  'file:write': 'Write or modify files on your computer',
  'file:delete': 'Delete files from your computer',
  'shell:execute': 'Run shell commands',
  'web:fetch': 'Access websites and APIs',
  'browser:open': 'Open URLs in your browser',
}

export function getToolDescription(toolName: string, action: string): string {
  const key = `${toolName}:${action.split(':')[0]}`
  return TOOL_DESCRIPTIONS[key] || `${toolName}: ${action}`
}
