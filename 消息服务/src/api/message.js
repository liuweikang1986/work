import request from './index'

export const sendIMMessage = (data) => {
  return request({
    url: '/message/im/send',
    method: 'post',
    data,
  })
}

export const sendEmailMessage = (data) => {
  return request({
    url: '/message/email/send',
    method: 'post',
    data,
  })
}

export const uploadFile = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return request({
    url: '/message/upload',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

export const getMessageLedger = (params) => {
  return request({
    url: '/message/ledger',
    method: 'get',
    params,
  })
}

export const getMessageDetail = (id) => {
  return request({
    url: `/message/detail/${id}`,
    method: 'get',
  })
}

export const getSendStatus = (messageId) => {
  return request({
    url: `/message/status/${messageId}`,
    method: 'get',
  })
}
