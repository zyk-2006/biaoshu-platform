import request from '@/utils/request'

export function getWorkspaceMembers(workspaceId) {
  return request({
    url: `/workspace/${workspaceId}/members`,
    method: 'get'
  })
}

export function inviteUserToWorkspace(workspaceId, inviteeUid) {
  return request({
    url: `/workspace/${workspaceId}/invite`,
    method: 'post',
    params: { inviteeUid }
  })
}

export function acceptInvitation(token) {
  return request({
    url: '/workspace/invitation/accept',
    method: 'post',
    params: { token }
  })
}

export function removeMember(workspaceId, userId) {
  return request({
    url: `/workspace/${workspaceId}/members/${userId}`,
    method: 'delete'
  })
}

export function getMyWorkspaces() {
  return request({
    url: '/workspace/my',
    method: 'get'
  })
}

export function createWorkspace(data) {
  return request({
    url: '/workspace',
    method: 'post',
    data
  })
}

export function deleteWorkspace(id) {
  return request({
    url: `/workspace/${id}`,
    method: 'delete'
  })
}

export function addUserToWorkspace(workspaceId, userId, role = 'member') {
  return request({
    url: `/workspace/${workspaceId}/users/${userId}`,
    method: 'post',
    params: { role }
  })
}

export function removeUserFromWorkspace(workspaceId, userId) {
  return request({
    url: `/workspace/${workspaceId}/users/${userId}`,
    method: 'delete'
  })
}
