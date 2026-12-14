// 提交审批
export const submitProject = (projectId, remark = '') => {
  return request({
    url: `/api/project/${projectId}/submit`,
    method: 'post',
    data: { remark }
  })
}