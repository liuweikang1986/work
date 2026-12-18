import dayjs from 'dayjs'

const organizations = [
  {
    id: '1',
    name: '集团总部',
    parentId: null,
    children: [
      {
        id: '1-1',
        name: '集团领导',
        parentId: '1',
      },
      {
        id: '1-2',
        name: '办公室(党办、董办、总办、机关党办、工会办)',
        parentId: '1',
      },
      {
        id: '1-3',
        name: '党委组织部(巡察工作办公室)',
        parentId: '1',
      },
      {
        id: '1-4',
        name: '党委宣传部(信访维稳办)',
        parentId: '1',
      },
      {
        id: '1-5',
        name: '纪委监察专员办公室',
        parentId: '1',
        children: [
          { id: '1-5-1', name: '审查调查室', parentId: '1-5' },
          { id: '1-5-2', name: '监督检查室', parentId: '1-5' },
          { id: '1-5-3', name: '综合室', parentId: '1-5' },
        ],
      },
      {
        id: '1-6',
        name: '人力资源部',
        parentId: '1',
      },
      {
        id: '1-7',
        name: '战略发展部(科技创新工作促进办公室)',
        parentId: '1',
      },
      {
        id: '1-8',
        name: '产业发展部(不动产管理部)',
        parentId: '1',
      },
      {
        id: '1-9',
        name: '文体事业部',
        parentId: '1',
      },
      {
        id: '1-10',
        name: '资本运营部(金融监管部)',
        parentId: '1',
      },
      {
        id: '1-11',
        name: '财务管理部',
        parentId: '1',
      },
      {
        id: '1-12',
        name: '资产管理部',
        parentId: '1',
      },
      {
        id: '1-13',
        name: '法律合规部',
        parentId: '1',
      },
    ],
  },
]

const users = [
  { id: 'u1', name: '张三', orgId: '1-1', email: 'zhangsan@company.com', phone: '13800138001', department: '集团领导', authorized: true },
  { id: 'u2', name: '李四', orgId: '1-2', email: 'lisi@company.com', phone: '13800138002', department: '办公室(党办、董办、总办、机关党办、工会办)', authorized: true },
  { id: 'u3', name: '王五', orgId: '1-2', email: 'wangwu@company.com', phone: '13800138003', department: '办公室(党办、董办、总办、机关党办、工会办)', authorized: true },
  { id: 'u4', name: '赵六', orgId: '1-3', email: 'zhaoliu@company.com', phone: '13800138004', department: '党委组织部(巡察工作办公室)', authorized: true },
  { id: 'u5', name: '钱七', orgId: '1-4', email: 'qianqi@company.com', phone: '13800138005', department: '党委宣传部(信访维稳办)', authorized: true },
  { id: 'u6', name: '孙八', orgId: '1-5', email: 'sunba@company.com', phone: '13800138006', department: '纪委监察专员办公室', authorized: true },
  { id: 'u7', name: '周九', orgId: '1-5-1', email: 'zhoujiu@company.com', phone: '13800138007', department: '审查调查室', authorized: true },
  { id: 'u8', name: '吴十', orgId: '1-5-2', email: 'wushi@company.com', phone: '13800138008', department: '监督检查室', authorized: true },
  { id: 'u9', name: '郑十一', orgId: '1-5-3', email: 'zhengshiyi@company.com', phone: '13800138009', department: '综合室', authorized: true },
  { id: 'u10', name: '刘十二', orgId: '1-6', email: 'liushier@company.com', phone: '13800138010', department: '人力资源部', authorized: true },
  { id: 'u11', name: '陈十三', orgId: '1-7', email: 'chenshisan@company.com', phone: '13800138011', department: '战略发展部(科技创新工作促进办公室)', authorized: true },
  { id: 'u12', name: '林十四', orgId: '1-8', email: 'linshisi@company.com', phone: '13800138012', department: '产业发展部(不动产管理部)', authorized: true },
  { id: 'u13', name: '黄十五', orgId: '1-9', email: 'huangshiwu@company.com', phone: '13800138013', department: '文体事业部', authorized: true },
  { id: 'u14', name: '何十六', orgId: '1-10', email: 'heshiliu@company.com', phone: '13800138014', department: '资本运营部(金融监管部)', authorized: true },
  { id: 'u15', name: '罗十七', orgId: '1-11', email: 'luoshiqi@company.com', phone: '13800138015', department: '财务管理部', authorized: true },
  { id: 'u16', name: '马十八', orgId: '1-12', email: 'mashiba@company.com', phone: '13800138016', department: '资产管理部', authorized: true },
  { id: 'u17', name: '梁十九', orgId: '1-13', email: 'liangshijiu@company.com', phone: '13800138017', department: '法律合规部', authorized: true },
]

let messageLedger = [
  {
    id: 'm1',
    content: '关于系统升级的通知',
    type: 'email',
    sendTime: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'),
    receiverCount: 5,
    attachments: ['升级说明.pdf'],
  },
  {
    id: 'm2',
    content: '明天上午10点开会',
    type: 'im',
    sendTime: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
    receiverCount: 3,
    attachments: [],
  },
]

let messageRecords = [
  {
    messageId: 'm1',
    type: 'email',
    content: '关于系统升级的通知',
    subject: '系统升级通知',
    receivers: [
      { userId: 'u1', userName: '张三', receiveTime: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), sendStatus: 'success', readStatus: 'read' },
      { userId: 'u2', userName: '李四', receiveTime: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), sendStatus: 'success', readStatus: 'read' },
      { userId: 'u3', userName: '王五', receiveTime: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), sendStatus: 'success', readStatus: 'unread' },
      { userId: 'u4', userName: '赵六', receiveTime: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), sendStatus: 'success', readStatus: 'unread' },
      { userId: 'u5', userName: '钱七', receiveTime: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), sendStatus: 'success', readStatus: 'unread' },
    ],
    sendTime: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'),
    attachments: [
      { fileName: '升级说明.pdf', fileSize: 102400, fileUrl: '/uploads/升级说明.pdf' }
    ],
  },
  {
    messageId: 'm2',
    type: 'im',
    content: '明天上午10点开会',
    receivers: [
      { userId: 'u6', userName: '孙八', receiveTime: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'), sendStatus: 'success', readStatus: 'read' },
      { userId: 'u7', userName: '周九', receiveTime: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'), sendStatus: 'success', readStatus: 'unread' },
      { userId: 'u8', userName: '吴十', receiveTime: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'), sendStatus: 'success', readStatus: 'unread' },
    ],
    sendTime: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
    attachments: [],
  },
]

export const mockGetOrganizationTree = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        data: organizations,
      })
    }, 300)
  })
}

export const mockGetAuthorizedUsers = (orgId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filteredUsers = users.filter((user) => {
        if (orgId === 'all') return user.authorized
        return user.orgId === orgId && user.authorized
      })
      resolve({
        success: true,
        data: filteredUsers,
      })
    }, 300)
  })
}

export const mockSendIMMessage = (data) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const messageId = `m${Date.now()}`
      const sendTime = dayjs().format('YYYY-MM-DD HH:mm:ss')

      const receivers = data.receivers.map((userId) => {
        const user = users.find((u) => u.id === userId)
        return {
          userId,
          userName: user?.name || '',
          receiveTime: sendTime,
          sendStatus: 'success',
          readStatus: 'unread',
        }
      })

      messageRecords.push({
        messageId,
        type: 'im',
        content: data.content,
        receivers,
        sendTime,
        attachments: data.attachments || [],
      })

      messageLedger.unshift({
        id: messageId,
        content: data.content,
        type: 'im',
        sendTime,
        receiverCount: data.receivers.length,
        attachments: data.attachments || [],
      })

      resolve({
        success: true,
        data: { messageId, sendTime },
      })
    }, 500)
  })
}

export const mockSendEmailMessage = (data) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const messageId = `m${Date.now()}`
      const sendTime = dayjs().format('YYYY-MM-DD HH:mm:ss')

      const receivers = data.receivers.map((userId) => {
        const user = users.find((u) => u.id === userId)
        return {
          userId,
          userName: user?.name || '',
          receiveTime: sendTime,
          sendStatus: 'success',
          readStatus: 'unread',
        }
      })

      messageRecords.push({
        messageId,
        type: 'email',
        content: data.content,
        subject: data.subject,
        receivers,
        sendTime,
        attachments: data.attachments || [],
      })

      messageLedger.unshift({
        id: messageId,
        content: data.content,
        type: 'email',
        sendTime,
        receiverCount: data.receivers.length,
        attachments: data.attachments || [],
      })

      resolve({
        success: true,
        data: { messageId, sendTime },
      })
    }, 500)
  })
}

export const mockUploadFile = (file) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        data: {
          fileName: file.name,
          fileSize: file.size,
          fileUrl: `/uploads/${file.name}`,
        },
      })
    }, 800)
  })
}

export const mockGetMessageLedger = (params = {}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let data = [...messageLedger]
      if (params.type) {
        data = data.filter((item) => item.type === params.type)
      }
      resolve({
        success: true,
        data: {
          list: data,
          total: data.length,
        },
      })
    }, 300)
  })
}

export const mockGetMessageDetail = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const record = messageRecords.find((r) => r.messageId === id)
      resolve({
        success: true,
        data: record,
      })
    }, 300)
  })
}
