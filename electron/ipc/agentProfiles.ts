import { ipcMain } from 'electron'
import {
  createAgentProfile,
  createAgentTeam,
  deleteAgentProfile,
  deleteAgentTeam,
  getAgentProfile,
  getAgentTeam,
  listAgentProfiles,
  listAgentTeams,
  updateAgentProfile,
  updateAgentTeam,
} from '../services/agentProfiles.js'
import type {
  AgentProfileInput,
  AgentProfileUpdate,
  AgentTeamInput,
  AgentTeamUpdate,
} from '../../shared/agentProfiles'

export function registerAgentProfileHandlers() {
  // Agent profiles (roster roles)
  ipcMain.handle('agentProfiles:list', async () => {
    return listAgentProfiles()
  })

  ipcMain.handle('agentProfiles:get', async (_, id: string) => {
    return getAgentProfile(id)
  })

  ipcMain.handle('agentProfiles:create', async (_, input: AgentProfileInput) => {
    return createAgentProfile(input)
  })

  ipcMain.handle('agentProfiles:update', async (_, id: string, updates: AgentProfileUpdate) => {
    return updateAgentProfile(id, updates)
  })

  ipcMain.handle('agentProfiles:delete', async (_, id: string) => {
    return { success: deleteAgentProfile(id) }
  })

  // Agent teams (lead mode + council config)
  ipcMain.handle('agentTeams:list', async () => {
    return listAgentTeams()
  })

  ipcMain.handle('agentTeams:get', async (_, id: string) => {
    return getAgentTeam(id)
  })

  ipcMain.handle('agentTeams:create', async (_, input: AgentTeamInput) => {
    return createAgentTeam(input)
  })

  ipcMain.handle('agentTeams:update', async (_, id: string, updates: AgentTeamUpdate) => {
    return updateAgentTeam(id, updates)
  })

  ipcMain.handle('agentTeams:delete', async (_, id: string) => {
    return { success: deleteAgentTeam(id) }
  })
}
