import React, { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Calendar, Clock, FileText } from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  parsedData?: LeaveRequest
}

interface LeaveRequest {
  startDate?: string
  endDate?: string
  days?: number
  type?: string
  reason?: string
  [key: string]: any
}

const LeaveRequestChat: React.FC<{ initialInput?: string }> = ({ initialInput }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: '您好!我是智能请假助手。请用自然语言告诉我您的请假需求,例如:"我想从明天开始请假3天,事假,家里有事"。',
      timestamp: new Date()
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [editingRequest, setEditingRequest] = useState<LeaveRequest | null>(null)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [attachments, setAttachments] = useState<File[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [attachError, setAttachError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // NLU 解析函数 - 模拟自然语言理解
  const parseLeaveRequest = (text: string): LeaveRequest => {
    const parsed: LeaveRequest = {}

    // 解析请假类型
    const typePatterns = [
      { pattern: /年假|annual.*leave/i, value: '年假' },
      { pattern: /病假|sick.*leave/i, value: '病假' },
      { pattern: /事假|personal.*leave/i, value: '事假' },
      { pattern: /调休|compensatory.*leave/i, value: '调休' },
      { pattern: /婚假|marriage.*leave/i, value: '婚假' },
      { pattern: /产假|maternity.*leave/i, value: '产假' }
    ]

    for (const { pattern, value } of typePatterns) {
      if (pattern.test(text)) {
        parsed.type = value
        break
      }
    }

    // 解析日期 - 简化版本
    const datePatterns = [
      /(\d{4})[年\-/](\d{1,2})[月\-/](\d{1,2})/g,
      /(\d{1,2})[月\-/](\d{1,2})/g,
      /今天|today/i,
      /明天|tomorrow/i,
      /后天/i,
      /下周一|下个周一/i
    ]

    let dateMatches: RegExpExecArray[] = []
    datePatterns.forEach(pattern => {
      const regex = new RegExp(pattern.source, pattern.flags)
      let match
      while ((match = regex.exec(text)) !== null) {
        dateMatches.push(match)
      }
    })

    if (dateMatches.length > 0) {
      // 简化处理:第一个日期为开始日期
      parsed.startDate = '2026-01-15'
      if (dateMatches.length > 1) {
        parsed.endDate = '2026-01-17'
      }
    }

    // 解析天数
    const daysPattern = /(\d+)\s*[天日]/i
    const daysMatch = text.match(daysPattern)
    if (daysMatch) {
      parsed.days = parseInt(daysMatch[1])
    } else {
      parsed.days = 1
    }

    // 解析原因 - 提取请假原因关键词
    const reasonPatterns = [
      /因为|由于|原因|理由[:：]\s*([^.。]+)/,
      /有[事病病]/
    ]

    for (const pattern of reasonPatterns) {
      const match = text.match(pattern)
      if (match) {
        parsed.reason = match[1] || match[0]
        break
      }
    }

    if (!parsed.reason) {
      parsed.reason = '个人原因'
    }

    return parsed
  }

  const handleSend = async (text?: string) => {
    const content = typeof text === 'string' ? text : inputValue
    if (!content.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsTyping(true)

    // 模拟 NLU 处理延迟
    await new Promise(resolve => setTimeout(resolve, 1000))

    const parsedData = parseLeaveRequest(content)

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '我已经理解您的请假需求,请确认以下信息:',
      timestamp: new Date(),
      parsedData
    }

    setMessages(prev => [...prev, assistantMessage])
    setIsTyping(false)
    setEditingRequest(parsedData)

    // 如果请假类型需要附件，发送提示消息并在输入区展示上传入口
    const needAttachTypes = ['病假', '婚假', '产假']
    if (parsedData.type && needAttachTypes.includes(parsedData.type)) {
      const attachMsg: Message = {
        id: (Date.now() + 2).toString(),
        role: 'assistant',
        content: `提醒：${parsedData.type} 需要上传附件材料。请使用下方的上传入口添加证明文件（照片或 PDF）。`,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, attachMsg])
    }
  }

  const handleEditRequest = (field: keyof LeaveRequest, value: string | number) => {
    if (editingRequest) {
      setEditingRequest({ ...editingRequest, [field]: value })
    }
  }

  const handleConfirmSubmit = () => {
    // 强制校验：对于需要附件的请假类型，必须至少上传一个附件
    const needAttachTypes = ['病假', '婚假', '产假']
    if (editingRequest && needAttachTypes.includes(editingRequest.type || '') && attachments.length === 0) {
      setAttachError('此类请假需要上传至少一份证明材料，请先上传附件。')
      return
    }

    const confirmMessage: Message = {
      id: Date.now().toString(),
      role: 'assistant',
      content: `请假申请已成功提交!\n\n请假类型: ${editingRequest?.type}\n请假时间: ${editingRequest?.startDate} 至 ${editingRequest?.endDate}\n请假天数: ${editingRequest?.days}天\n请假原因: ${editingRequest?.reason}\n附件: ${attachments.length > 0 ? attachments.map(a => a.name).join(', ') : '无'}\n\n您的申请已发送给主管审批,请耐心等待审批结果。`,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, confirmMessage])
    setEditingRequest(null)
    setShowConfirmModal(false)
    setAttachments([])
    setAttachError(null)

    // 重置对话,添加新的欢迎消息
    setTimeout(() => {
      const welcomeMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '您可以继续提交新的请假申请,或者询问其他问题。',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, welcomeMessage])
    }, 2000)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : []
    if (files.length > 0) {
      setAttachments(prev => [...prev, ...files])
    }
    // reset value to allow re-upload same file
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleRemoveAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  // 支持通过 initialInput 自动触发发送
  useEffect(() => {
    if (initialInput && initialInput.trim()) {
      // 微延迟以确保组件已挂载
      const t = setTimeout(() => handleSend(initialInput), 200)
      return () => clearTimeout(t)
    }
  }, [initialInput])

  const renderParsedData = (data: LeaveRequest) => (
    <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-blue-900 flex items-center gap-2">
          <FileText size={18} />
          请假信息确认
        </h4>
        <button
          onClick={() => { setAttachError(null); setShowConfirmModal(true) }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          确认提交
        </button>
      </div>
      {/* 如果请假类型需要附件，显示提示和上传入口 */}
      {['病假', '婚假', '产假'].includes(data.type || '') && (
        <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md text-sm text-yellow-800">
          <div className="font-medium">注意：{data.type} 需要上传附件材料</div>
          <div className="mt-2 flex items-center gap-2">
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} multiple />
            <button onClick={handleUploadClick} className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-md text-sm">上传附件</button>
            <span className="text-xs text-yellow-700">支持照片或 PDF，上传后会随申请提交</span>
          </div>
        </div>
      )}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-gray-600 flex items-center gap-2">
            <Calendar size={16} />
            请假类型:
          </span>
          <select
            value={data.type || '事假'}
            onChange={(e) => handleEditRequest('type', e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm bg-white"
          >
            <option value="事假">事假</option>
            <option value="病假">病假</option>
            <option value="年假">年假</option>
            <option value="调休">调休</option>
            <option value="婚假">婚假</option>
            <option value="产假">产假</option>
          </select>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-600 flex items-center gap-2">
            <Calendar size={16} />
            开始日期:
          </span>
          <input
            type="date"
            value={data.startDate || ''}
            onChange={(e) => handleEditRequest('startDate', e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-600 flex items-center gap-2">
            <Calendar size={16} />
            结束日期:
          </span>
          <input
            type="date"
            value={data.endDate || ''}
            onChange={(e) => handleEditRequest('endDate', e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-600 flex items-center gap-2">
            <Clock size={16} />
            请假天数:
          </span>
          <input
            type="number"
            value={data.days || 1}
            onChange={(e) => handleEditRequest('days', parseInt(e.target.value))}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm w-20"
          />
        </div>
        <div className="flex items-start justify-between">
          <span className="text-gray-600 flex items-center gap-2 mt-1">
            <FileText size={16} />
            请假原因:
          </span>
          <textarea
            value={data.reason || ''}
            onChange={(e) => handleEditRequest('reason', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm w-64 h-20 resize-none"
          />
        </div>
        {attachments.length > 0 && (
          <div className="mt-3">
            <div className="text-sm text-gray-700 mb-2">已选择附件：</div>
            <div className="flex flex-wrap gap-2">
              {attachments.map((f, idx) => (
                <div key={idx} className="px-3 py-1 bg-white border border-gray-200 rounded-md text-sm flex items-center gap-3">
                  <span className="max-w-[220px] truncate">{f.name}</span>
                  <button onClick={() => handleRemoveAttachment(idx)} className="text-red-500 text-xs">移除</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">智能请假申请</h1>
          <p className="text-gray-600">通过自然语言交互,快速提交请假申请</p>
        </div>

        {/* 聊天界面 */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* 消息区域 */}
          <div className="h-[500px] overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-gray-50 to-white">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex max-w-[80%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* 头像 */}
                  <div className={`flex-shrink-0 ${message.role === 'user' ? 'ml-3' : 'mr-3'}`}>
                    {message.role === 'user' ? (
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                        <User size={20} className="text-white" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                        <Bot size={20} className="text-white" />
                      </div>
                    )}
                  </div>

                  {/* 消息内容 */}
                  <div
                    className={`px-4 py-3 rounded-2xl ${
                      message.role === 'user'
                        ? 'bg-blue-600 text-white rounded-br-md'
                        : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md shadow-sm'
                    }`}
                  >
                    <div className="whitespace-pre-line">{message.content}</div>
                    {message.parsedData && renderParsedData(message.parsedData)}
                    <div className={`text-xs mt-2 ${message.role === 'user' ? 'text-blue-100' : 'text-gray-400'}`}>
                      {message.timestamp.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                    <Bot size={20} className="text-white" />
                  </div>
                  <div className="px-4 py-3 bg-white border border-gray-200 rounded-2xl rounded-bl-md shadow-sm">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* 输入区域 */}
          <div className="border-t border-gray-200 p-4 bg-white">
            <div className="flex items-center gap-3">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="用自然语言描述您的请假需求,例如:我想明天请假3天,事假"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex items-center gap-2">
                <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} multiple />
                <button
                  onClick={handleUploadClick}
                  className="px-3 py-2 rounded-xl font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors flex items-center gap-2"
                  title="上传附件"
                >
                  <FileText size={16} />
                  上传
                </button>
                <button
                  onClick={() => handleSend()}
                  disabled={!inputValue.trim()}
                  className={`px-6 py-3 rounded-xl font-medium transition-colors flex items-center gap-2 ${
                    inputValue.trim()
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Send size={18} />
                  发送
                </button>
              </div>
            </div>
            {attachments.length > 0 && (
              <div className="mt-3 flex items-center gap-3">
                <span className="text-sm text-gray-600">已上传附件：</span>
                <div className="flex flex-wrap gap-2">
                  {attachments.map((file, idx) => (
                    <div key={idx} className="px-3 py-1 bg-gray-100 rounded-full text-sm flex items-center gap-2">
                      <span className="max-w-[160px] truncate">{file.name}</span>
                      <button onClick={() => handleRemoveAttachment(idx)} className="text-red-500 text-xs">移除</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="text-xs text-gray-500">快速输入:</span>
              {['明天请假1天事假', '下周一到周三请病假', '年假5天回老家', '调休2天处理私事'].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setInputValue(suggestion)}
                  className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 提示信息 */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-800 mb-2">💡 使用提示</h3>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• 可以用口语化的方式描述请假需求,系统会自动解析</li>
            <li>• 支持识别请假类型:年假、病假、事假、调休、婚假、产假等</li>
            <li>• 解析后可以直接修改确认信息,确保准确性</li>
            <li>• 请假申请将发送给主管进行审批</li>
          </ul>
        </div>
      </div>

      {/* 确认弹窗 */}
      {showConfirmModal && editingRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-xl font-bold text-gray-800 mb-4">确认提交请假申请</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">请假类型:</span>
                <span className="font-medium">{editingRequest.type}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">开始日期:</span>
                <span className="font-medium">{editingRequest.startDate}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">结束日期:</span>
                <span className="font-medium">{editingRequest.endDate}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">请假天数:</span>
                <span className="font-medium">{editingRequest.days}天</span>
              </div>
              <div className="py-2 border-b">
                <span className="text-gray-600 block mb-1">请假原因:</span>
                <span className="font-medium">{editingRequest.reason}</span>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                返回修改
              </button>
              <div className="flex-1">
                {attachError && (
                  <div className="text-red-600 text-sm mb-2">{attachError}</div>
                )}
                <button
                  onClick={handleConfirmSubmit}
                  disabled={editingRequest && ['病假', '婚假', '产假'].includes(editingRequest.type || '') && attachments.length === 0}
                  className={`w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors ${editingRequest && ['病假', '婚假', '产假'].includes(editingRequest.type || '') && attachments.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  确认提交
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LeaveRequestChat
