import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Descriptions, Table, Tag, Button, Empty, Spin, Alert, message } from 'antd'
import { ArrowLeftOutlined, CheckCircleOutlined, CloseCircleOutlined, DownloadOutlined } from '@ant-design/icons'
import { mockGetMessageDetail } from '../services/mockDataService'

const MessageDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    setLoading(true)
    try {
      const result = await mockGetMessageDetail(id)
      if (result.success) {
        setData(result.data)
      } else {
        setData(null)
      }
    } catch (error) {
      console.error('加载详情失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    navigate('/message-ledger')
  }

  const handleDownload = (file) => {
    message.success(`开始下载: ${file.fileName}`)
  }

  if (loading) {
    return (
      <Card title="消息详情" bordered={false}>
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin size="large" />
        </div>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card title="消息详情" bordered={false}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={handleBack}
          style={{ marginBottom: 16 }}
        >
          返回
        </Button>
        <Empty description="未找到该消息记录" />
      </Card>
    )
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

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={handleBack}
        style={{ marginBottom: 16 }}
      >
        返回台账
      </Button>

      <Alert
        message="提示"
        description="此页面为只读模式，仅供查看消息详情"
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />

      <Card title="基本信息" bordered={false} style={{ marginBottom: 16 }}>
        <Descriptions column={2} bordered>
          <Descriptions.Item label="消息类型">
            {data.type === 'email' ? <Tag color="blue">邮件</Tag> : <Tag color="green">IM消息</Tag>}
          </Descriptions.Item>
          <Descriptions.Item label="发送时间">{data.sendTime}</Descriptions.Item>
          {data.subject && (
            <Descriptions.Item label="邮件主题" span={2}>{data.subject}</Descriptions.Item>
          )}
          <Descriptions.Item label="接收人数">{data.receivers?.length || 0} 人</Descriptions.Item>
          <Descriptions.Item label="附件数量">{data.attachments?.length || 0} 个</Descriptions.Item>
          <Descriptions.Item label="消息内容" span={2}>
            <div style={{ whiteSpace: 'pre-wrap', maxHeight: 300, overflow: 'auto' }}>
              {data.content}
            </div>
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {data.attachments && data.attachments.length > 0 && (
        <Card title="附件列表" bordered={false} style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {data.attachments.map((file, index) => (
              <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Tag color="orange">附件 {index + 1}</Tag>
                <span>{file.fileName}</span>
                <span style={{ color: '#999', fontSize: 12 }}>
                  ({(file.fileSize / 1024).toFixed(2)} KB)
                </span>
                <Button
                  type="link"
                  size="small"
                  icon={<DownloadOutlined />}
                  onClick={() => handleDownload(file)}
                >
                  下载
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card title="接收人列表" bordered={false}>
        <Table
          columns={columns}
          dataSource={data.receivers || []}
          rowKey="userId"
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>
    </div>
  )
}

export default MessageDetail
