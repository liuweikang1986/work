import { mockSendIMMessage, mockSendEmailMessage, mockUploadFile } from './mockDataService'
import { sendIMMessage, sendEmailMessage, uploadFile } from '../api/message'

export const sendIMMessageService = async (data) => {
  try {
    const result = await sendIMMessage(data)
    return result
  } catch (error) {
    console.error('IM发送失败，使用模拟数据:', error)
    return mockSendIMMessage(data)
  }
}

export const sendEmailMessageService = async (data) => {
  try {
    const result = await sendEmailMessage(data)
    return result
  } catch (error) {
    console.error('邮件发送失败，使用模拟数据:', error)
    return mockSendEmailMessage(data)
  }
}

export const uploadFileService = async (file) => {
  try {
    const result = await uploadFile(file)
    return result
  } catch (error) {
    console.error('文件上传失败，使用模拟数据:', error)
    return mockUploadFile(file)
  }
}
