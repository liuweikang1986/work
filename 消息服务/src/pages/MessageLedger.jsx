import React, { useState, useEffect } from 'react'
import { Card, Table, Tag, Button, Space, Input, Select, message } from 'antd'
import { SearchOutlined, EyeOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { mockGetMessageLedger } from '../services/mockDataService'

const { Option } = Select

const MessageLedger = () => {
  const navigate = useNavigate()
  const [dataSource, setDataSource] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchType, setSearchType] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const result = await mockGetMessageLedger({ type: searchType })
      if (result.success) {
        let data = result.data.list
        if (searchKeyword) {
          data = data.filter((item) => item.content.includes(searchKeyword))
        }
        setDataSource(data)
      }
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    loadData()
  }

  const handleReset = () => {
    setSearchType('')
    setSearchKeyword('')
    loadData()
  }

  const handleViewDetail = (record) => {
    navigate(`/message-detail/${record.id}`)
  }

  const columns = [
    {
      title: '序号',
      key: 'index',
      render: (_, __, index) => index + 1,
      width: 80,
    },
    {
      title: '内容',
      dataIndex: 'content',
      key: 'content',
      ellipsis: true,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type) => {
        if (type === 'email') {
          return <Tag color="blue">邮件</Tag>
        }
        return <Tag color="green">IM</Tag>
      },
    },
    {
      title: '发送时间',
      dataIndex: 'sendTime',
      key: 'sendTime',
      width: 180,
    },
    {
      title: '接收人数',
      dataIndex: 'receiverCount',
      key: 'receiverCount',
      width: 100,
      render: (count) => `${count}人`,
    },
    {
      title: '附件',
      dataIndex: 'attachments',
      key: 'attachments',
      width: 120,
      render: (attachments) => {
        if (attachments && attachments.length > 0) {
          return <Tag color="orange">{attachments.length}个</Tag>
        }
        return <Tag>无</Tag>
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetail(record)}
        >
          详情
        </Button>
      ),
    },
  ]

  return (
    <Card title="消息发送台账" bordered={false}>
      <div style={{ marginBottom: 16, display: 'flex', gap: 12 }}>
        <Select
          placeholder="选择消息类型"
          value={searchType}
          onChange={setSearchType}
          style={{ width: 120 }}
          allowClear
        >
          <Option value="im">IM消息</Option>
          <Option value="email">邮件</Option>
        </Select>
        <Input
          placeholder="搜索消息内容"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          style={{ width: 200 }}
          onPressEnter={handleSearch}
        />
        <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
          搜索
        </Button>
        <Button onClick={handleReset}>重置</Button>
      </div>

      <Table
        columns={columns}
        dataSource={dataSource}
        rowKey="id"
        loading={loading}
        pagination={{
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条记录`,
        }}
      />
    </Card>
  )
}

export default MessageLedger
