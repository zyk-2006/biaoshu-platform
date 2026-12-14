import request from '@/utils/request'

export function getInbox() {
  return request({
    url: '/message/inbox',
    method: 'get'
  })
}

export function getOutbox() {
  return request({
    url: '/message/outbox',
    method: 'get'
  })
}

export function getUnreadCount() {
  return request({
    url: '/message/unread/count',
    method: 'get'
  })
}

export function getUnreadMessages() {
  return request({
    url: '/message/unread',
    method: 'get'
  })
}

export function getMessageById(id) {
  return request({
    url: `/message/${id}`,
    method: 'get'
  })
}

export function markAsRead(id) {
  return request({
    url: `/message/read/${id}`,
    method: 'post'
  })
}

export function markAllAsRead() {
  return request({
    url: '/message/read-all',
    method: 'post'
  })
}

export function deleteMessage(id) {
  return request({
    url: `/message/${id}`,
    method: 'delete'
  })
}

export function handleInvitation(messageId, accept) {
  return request({
    url: `/message/invitation/${messageId}/handle`,
    method: 'post',
    params: { accept }
  })
}
