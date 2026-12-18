import React, { useState, useEffect } from 'react'
import { Card, Tabs, Button, Input, Upload, message, Table, Space, Tag, Modal, Alert, Divider, Badge, Tree } from 'antd'
import { InboxOutlined, SendOutlined, CheckCircleOutlined, CloseCircleOutlined, UserOutlined, DeleteOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { mockGetOrganizationTree, mockGetAuthorizedUsers } from '../services/mockDataService'
import { sendIMMessageService, sendEmailMessageService, uploadFileService } from '../services/messageService'

const { TextArea } = Input
const { Dragger } = Upload

const MessageSend = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('im')
  const [orgTree, setOrgTree] = useState([])
  const [users, setUsers] = useState([])
  const [selectedUsers, setSelectedUsers] = useState([])
  const [content, setContent] = useState('')
  const [subject, setSubject] = useState('')
  const [attachments, setAttachments] = useState([])
  const [sendRecords, setSendRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [contactModalVisible, setContactModalVisible] = useState(false)
  const [selectedOrgKeys, setSelectedOrgKeys] = useState([])
  const [selectedUserIds, setSelectedUserIds] = useState([])
  const [allAuthorizedUsers, setAllAuthorizedUsers] = useState([])

  useEffect(() => {
    loadOrganizationTree()
    loadAllAuthorizedUsers()
  }, [])

  const loadOrganizationTree = async () => {
    try {
      const result = await mockGetOrganizationTree()
      if (result.success) {
        setOrgTree(result.data)
      }
    } catch (error) {
      message.error('加载组织机构失败')
    }
  }

  const loadAllAuthorizedUsers = async () => {
    try {
      const result = await mockGetAuthorizedUsers('all')
      if (result.success) {
        setAllAuthorizedUsers(result.data)
      }
    } catch (error) {
      message.error('加载用户失败')
    }
  }

  const handleOpenContactModal = () => {
    setSelectedUserIds(selectedUsers.map(u => u.id))
    setSelectedOrgKeys([])
    setContactModalVisible(true)
  }

  const handleTreeSelect = async (selectedKeys, info) => {
    setSelectedOrgKeys(selectedKeys)
    if (selectedKeys.length > 0) {
      const orgId = selectedKeys[0]
      loadUsers(orgId)
    } else {
      setUsers(allAuthorizedUsers)
    }
  }

  const loadUsers = async (orgId) => {
    try {
      const result = await mockGetAuthorizedUsers(orgId)
      if (result.success) {
        setUsers(result.data)
      }
    } catch (error) {
      message.error('加载用户失败')
    }
  }

  const handleModalUserSelect = (selectedRowKeys) => {
    setSelectedUserIds(selectedRowKeys)
  }

  const handleConfirmSelect = () => {
    const selectedUsersList = allAuthorizedUsers.filter((user) => selectedUserIds.includes(user.id))
    setSelectedUsers(selectedUsersList)
    setContactModalVisible(false)
    setUsers([])
    setSelectedOrgKeys([])
  }

  const handleUpload = async (file) => {
    setUploading(true)
    try {
      const result = await uploadFileService(file)
      if (result.success) {
        setAttachments([...attachments, result.data])
        message.success('文件上传成功')
      }
    } catch (error) {
      message.error('文件上传失败')
    } finally {
      setUploading(false)
    }
    return false
  }

  const handleRemoveAttachment = (index) => {
    const newAttachments = attachments.filter((_, i) => i !== index)
    setAttachments(newAttachments)
  }

  const handleSend = async () => {
    if (selectedUsers.length === 0) {
      message.warning('请选择接收人')
      return
    }
    if (activeTab === 'email' && !subject) {
      message.warning('请输入邮件主题')
      return
    }
    if (!content) {
      message.warning('请输入消息内容')
      return
    }

    setLoading(true)
    try {
      const receiverIds = selectedUsers.map((user) => user.id)
      const data = {
        receivers: receiverIds,
        content,
        attachments,
      }

      if (activeTab === 'email') {
        data.subject = subject
        const result = await sendEmailMessageService(data)
        if (result.success) {
          const records = selectedUsers.map((user) => ({
            userId: user.id,
            userName: user.name,
            receiveTime: result.data.sendTime,
            sendStatus: 'success',
            readStatus: 'unread',
          }))
          setSendRecords(records)
          message.success('邮件发送成功')
        }
      } else {
        const result = await sendIMMessageService(data)
        if (result.success) {
          const records = selectedUsers.map((user) => ({
            userId: user.id,
            userName: user.name,
            receiveTime: result.data.sendTime,
            sendStatus: 'success',
            readStatus: 'unread',
          }))
          setSendRecords(records)
          message.success('IM消息发送成功')
        }
      }
    } catch (error) {
      message.error('发送失败')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setSelectedUsers([])
    setContent('')
    setSubject('')
    setAttachments([])
    setSendRecords([])
  }

  const handleRemoveUser = (userId) => {
    setSelectedUsers(selectedUsers.filter(u => u.id !== userId))
  }

  const columns = [
    {
      title: '接收人',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '接收时间',
      dataIndex: 'receiveTime',
      key: 'receiveTime',
    },
    {
      title: '发送状态',
      dataIndex: 'sendStatus',
      key: 'sendStatus',
      render: (status) => {
        if (status === 'success') {
          return <Tag color="success" icon={<CheckCircleOutlined />}>发送成功</Tag>
        }
        return <Tag color="error" icon={<CloseCircleOutlined />}>发送失败</Tag>
      }
    },
    {
      title: '阅读状态',
      dataIndex: 'readStatus',
      key: 'readStatus',
      render: (status) => {
        if (status === 'read') {
          return <Tag color="blue">已阅读</Tag>
        }
        return <Tag color="default">未阅读</Tag>
      }
    },
  ]

  const userColumns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      width: 150,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
  ]

  const modalUserColumns = [
    {
      title: '选择',
      width: 60,
      render: (_, record) => (
        <input
          type="checkbox"
          checked={selectedUserIds.includes(record.id)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedUserIds([...selectedUserIds, record.id])
            } else {
              setSelectedUserIds(selectedUserIds.filter(id => id !== record.id))
            }
          }}
        />
      ),
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 100,
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      width: 120,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
  ]

  return (
    <div>
      <Card title="消息发送" bordered={false}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'im',
              label: 'IM消息',
            },
            {
              key: 'email',
              label: '邮件',
            },
          ]}
        />
      </Card>

      <Card style={{ marginTop: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
            <label style={{ fontWeight: 'bold' }}>接收人</label>
            {selectedUsers.length > 0 && (
              <span style={{ marginLeft: 8, color: '#666', fontSize: 14, fontWeight: 'normal' }}>
                已选 {selectedUsers.length} 人
              </span>
            )}
          </div>
          <div style={{ padding: 12, background: '#fafafa', borderRadius: 4, border: '1px solid #f0f0f0', display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', minHeight: 50 }}>
            {selectedUsers.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, flex: 1 }}>
                {selectedUsers.map((user) => (
                  <Tag
                    key={user.id}
                    closable
                    onClose={() => handleRemoveUser(user.id)}
                    style={{ marginBottom: 4, fontSize: 14, padding: '4px 8px' }}
                  >
                    {user.name}
                  </Tag>
                ))}
              </div>
            )}
            {selectedUsers.length === 0 && (
              <span style={{ color: '#999', flex: 1 }}>请选择接收人</span>
            )}
            <Button
              icon={<UserOutlined />}
              onClick={handleOpenContactModal}
              type="default"
            >
              通讯录
            </Button>
          </div>
        </div>

        {activeTab === 'email' && (
          <div style={{ marginBottom: 16 }}>
            <h4>邮件主题</h4>
            <Input
              placeholder="请输入邮件主题"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              style={{ marginTop: 8 }}
            />
          </div>
        )}

        <div style={{ marginBottom: 16 }}>
          <h4>消息内容</h4>
          <TextArea
            placeholder="请输入消息内容"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            style={{ marginTop: 8 }}
          />
        </div>

        <div style={{ marginBottom: 24 }}>
          <h4>附件上传</h4>
          <Dragger
            multiple
            beforeUpload={handleUpload}
            showUploadList={false}
          >
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
            <p className="ant-upload-hint">支持单个或批量上传</p>
          </Dragger>
          {attachments.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <h5>已上传附件：</h5>
              {attachments.map((file, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
                  <span>{file.fileName}</span>
                  <Button
                    type="link"
                    danger
                    size="small"
                    onClick={() => handleRemoveAttachment(index)}
                  >
                    删除
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        <Space>
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={handleSend}
            loading={loading || uploading}
          >
            发送
          </Button>
          <Button onClick={handleReset}>重置</Button>
        </Space>
      </Card>

      {sendRecords.length > 0 && (
        <Card title="发送记录" style={{ marginTop: 16 }}>
          <Table
            dataSource={sendRecords}
            columns={columns}
            rowKey="userId"
            pagination={false}
          />
        </Card>
      )}

      <Modal
        title="选择接收人"
        open={contactModalVisible}
        onCancel={() => setContactModalVisible(false)}
        onOk={handleConfirmSelect}
        width={900}
        okText="确认选择"
        cancelText="取消"
      >
        <Alert
          message="提示"
          description="选择组织机构后，只能显示该机构中已授权的用户"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />

        <div style={{ display: 'flex', gap: 24, height: 400 }}>
          <div style={{ flex: 1, overflow: 'auto', borderRight: '1px solid #f0f0f0', paddingRight: 16 }}>
            <h4>组织机构</h4>
            <Tree
              treeData={orgTree}
              fieldNames={{ title: 'name', key: 'id', children: 'children' }}
              onSelect={handleTreeSelect}
              selectedKeys={selectedOrgKeys}
              style={{ marginTop: 8 }}
              showLine
            />
          </div>
          <div style={{ flex: 2, overflow: 'auto' }}>
            <h4>
              已授权用户
              {users.length > 0 && <span style={{ fontSize: 12, color: '#999', marginLeft: 8 }}>({users.length}人)</span>}
            </h4>
            <Table
              dataSource={users.length > 0 ? users : allAuthorizedUsers}
              columns={modalUserColumns}
              rowKey="id"
              pagination={{
                pageSize: 8,
                size: 'small',
              }}
              style={{ marginTop: 8 }}
              size="small"
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default MessageSend
