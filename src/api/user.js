import request from '@/utils/request'

// 获取用户列表
export const getUserList = (params) => {
  return request({
    url: '/user/list',
    method: 'get',
    params
  })
}

// 修改用户角色
export const updateUserRole = (id, role) => {
  return request({
    url: `/user/${id}/role`,
    method: 'put',
    params: { role }
  })
}

// 新增：启用用户
export const enableUser = (id) => {
  return request({
    url: `/user/${id}/enable`,
    method: 'post'
  })
}

// 新增：停用用户
export const disableUser = (id) => {
  return request({
    url: `/user/${id}/disable`,
    method: 'post'
  })
}
