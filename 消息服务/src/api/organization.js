import request from './index'

export const getOrganizationTree = () => {
  return request({
    url: '/organization/tree',
    method: 'get',
  })
}

export const getAuthorizedUsers = (orgId) => {
  return request({
    url: '/organization/users',
    method: 'get',
    params: { orgId },
  })
}

export const getUserInfo = (userId) => {
  return request({
    url: `/organization/users/${userId}`,
    method: 'get',
  })
}
