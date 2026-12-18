import React, { useEffect, useRef, useState } from 'react'
import { Send, Bot, User, Calendar, FileText, Upload, X, AlertCircle } from 'lucide-react'
import { extractMeetingInfo } from '../utils/meetingExtractor'
import { extractLeaveRequest } from '../utils/leaveExtractor'
import { extractTravelRequest } from '../utils/travelExtractor'

type Intent = 'leave' | 'meeting' | 'travel' | 'unknown'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  intent?: Intent
  parsed?: any
}

function detectIntent(text: string): Intent {
  const t = text.toLowerCase()
  const meetingKeywords = ['会议', '会议室', '开会', '召开', '主楼', '会议厅']
  const leaveKeywords = ['请假', '请假天', '想请假', '病假', '事假']
  const travelKeywords = ['出差', '出差到', '出差申请', '出差去', '去上海', '出差到上海']

  let meetingScore = 0
  let leaveScore = 0
  let travelScore = 0

  for (const k of meetingKeywords) if (t.includes(k)) meetingScore++
  for (const k of leaveKeywords) if (t.includes(k)) leaveScore++
  for (const k of travelKeywords) if (t.includes(k)) travelScore++

  if (/[0-9]{1,2}点|上午|下午|[0-9]{1,2}月|会议室/.test(t)) meetingScore++
  if (/\d+天|半天|请假/.test(t)) leaveScore++

  if (travelScore > meetingScore && travelScore > leaveScore && travelScore > 0) return 'travel'
  if (meetingScore > leaveScore && meetingScore > 0) return 'meeting'
  if (leaveScore > meetingScore && leaveScore > 0) return 'leave'
  if (meetingScore === leaveScore && meetingScore > 0 && t.includes('会议')) return 'meeting'
  return 'unknown'
}

const UnifiedChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: '欢迎使用 AI 助手。可以输入请假或会议预约相关的自然语言，例如：\n• 明天请假1天事假\n• 明天下午3点在301会议室开项目评审会',
      timestamp: new Date()
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [attachments, setAttachments] = useState<File[]>([])
  const [attachError, setAttachError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    const text = inputValue.trim()
    if (!text) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsTyping(true)

    await new Promise(resolve => setTimeout(resolve, 600))

    const intent = detectIntent(text)

    if (intent === 'leave') {
      const parsed = extractLeaveRequest(text)
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '我已理解为请假请求，请确认以下信息：',
        timestamp: new Date(),
        intent,
        parsed
      }
      setMessages(prev => [...prev, assistantMessage])
    } else if (intent === 'meeting') {
      const parsed = extractMeetingInfo(text)
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '我已识别为会议预约，请确认以下信息：',
        timestamp: new Date(),
        intent,
        parsed
      }
      setMessages(prev => [...prev, assistantMessage])
    } else if (intent === 'travel') {
      const parsed = extractTravelRequest(text)
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '我已识别为出差申请，请确认以下信息：',
        timestamp: new Date(),
        intent,
        parsed
      }
      setMessages(prev => [...prev, assistantMessage])
    } else {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '抱歉，我未能识别你的意图。你可以尝试明确写出“请假”或“会议”等关键词。',
        timestamp: new Date(),
        intent
      }
      setMessages(prev => [...prev, assistantMessage])
    }

    setIsTyping(false)
  }

  const handleConfirmLeave = (parsed: any) => {
    // 强制校验：对于需要附件的请假类型，必须至少上传一个附件
    const needAttachTypes = ['病假', '婚假', '产假']
    if (needAttachTypes.includes(parsed.type) && attachments.length === 0) {
      setAttachError(`此类请假需要上传至少一份证明材料，请先上传附件。`)
      return
    }

    const confirmMsg: Message = {
      id: Date.now().toString(),
      role: 'assistant',
      content: `请假申请已提交！\n类型: ${parsed.type ?? '未识别'}\n开始: ${parsed.startDate ?? '未识别'}\n天数: ${parsed.days ?? '未识别'}\n原因: ${parsed.reason ?? '未识别'}\n附件: ${attachments.length > 0 ? attachments.map(a => a.name).join(', ') : '无'}`,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, confirmMsg])
    setAttachments([])
    setAttachError(null)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : []
    if (files.length > 0) {
      setAttachments(prev => [...prev, ...files])
      setAttachError(null)
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleRemoveAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  const handleConfirmMeeting = (parsed: any) => {
    const confirmMsg: Message = {
      id: Date.now().toString(),
      role: 'assistant',
      content: `会议预约已创建！\n时间: ${parsed.time ?? '未识别'}\n地点: ${parsed.location ?? '未识别'}\n主题: ${parsed.topic ?? '未识别'}`,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, confirmMsg])
  }

  const handleConfirmTravel = (parsed: any) => {
    const budget = parsed.budget
    const content = `出差申请已提交！\n事由: ${parsed.reason ?? '未识别'}\n地点: ${parsed.location ?? '未识别'}\n出发: ${parsed.startDate ?? '未识别'}\n返回: ${parsed.endDate ?? '未识别'}\n预计天数: ${parsed.days ?? '未识别'}\n\n费用明细：\n• 住宿费：${budget?.accommodation ?? '未计算'} 元\n• 交通费：${budget?.transportation ?? '未计算'} 元\n• 餐费：${budget?.meal ?? '未计算'} 元\n• 补贴费：${budget?.subsidy ?? '未计算'} 元\n• 其他费用：${budget?.other ?? 0} 元\n\n预计总额：${budget?.estimatedTotal ?? '未计算'} 元`
    const confirmMsg: Message = {
      id: Date.now().toString(),
      role: 'assistant',
      content,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, confirmMsg])
  }

  // 可编辑的确认卡组件：请假
  const ParsedLeaveEditor: React.FC<{
    parsed: any
    onConfirm: (p: any) => void
  }> = ({ parsed, onConfirm }) => {
    const [local, setLocal] = useState({
      type: parsed.type ?? '事假',
      startDate: parsed.startDate ?? '',
      endDate: parsed.endDate ?? '',
      days: parsed.days ?? 1,
      reason: parsed.reason ?? ''
    })
    const [isSubmitting, setIsSubmitting] = useState(false)

    const needAttachTypes = ['病假', '婚假', '产假']
    const needAttach = needAttachTypes.includes(local.type)

    const handleConfirm = () => {
      setIsSubmitting(true)
      onConfirm(local)
    }

    return (
      <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-blue-900 flex items-center gap-2">
                <FileText size={18} /> 请假信息确认
              </h4>
              <div className="flex gap-2">
                {attachError && (
                  <div className="flex items-center text-red-600 text-sm">
                    <AlertCircle size={16} className="mr-1" />
                    {attachError}
                  </div>
                )}
                <button
                  onClick={handleConfirm}
                  disabled={isSubmitting}
                  className={`px-3 py-1 bg-blue-600 text-white rounded-md text-sm ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isSubmitting ? '已提交' : '确认提交'}
                </button>
              </div>
            </div>
        {needAttach && (
          <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md text-sm text-yellow-800">
            <div className="font-medium flex items-center gap-1">
              <AlertCircle size={14} />
              注意：{local.type} 需要上传附件材料
            </div>
            <div className="mt-2">
              <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} multiple accept="image/*,.pdf" />
              <button onClick={handleUploadClick} className="px-3 py-1.5 bg-yellow-100 text-yellow-800 rounded-md text-sm hover:bg-yellow-200 transition-colors flex items-center gap-1">
                <Upload size={14} />
                上传附件
              </button>
              <span className="ml-2 text-xs text-yellow-700">支持照片或 PDF，上传后会随申请提交</span>
            </div>
            {attachments.length > 0 && (
              <div className="mt-2">
                <div className="text-xs text-yellow-800 mb-1">已选择附件：</div>
                <div className="flex flex-wrap gap-1">
                  {attachments.map((file, idx) => (
                    <div key={idx} className="px-2 py-1 bg-white border border-yellow-300 rounded text-xs flex items-center gap-2">
                      <span className="max-w-[150px] truncate">{file.name}</span>
                      <button onClick={() => handleRemoveAttachment(idx)} className="text-red-500 hover:text-red-700">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <span className="w-20">类型：</span>
            <select value={local.type} onChange={(e) => setLocal({ ...local, type: e.target.value })} className="px-2 py-1 border rounded-md">
              <option>事假</option>
              <option>病假</option>
              <option>年假</option>
              <option>调休</option>
              <option>婚假</option>
              <option>产假</option>
            </select>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-20">开始：</span>
            <input type="text" value={local.startDate} onChange={(e) => setLocal({ ...local, startDate: e.target.value })} className="px-2 py-1 border rounded-md w-full" />
          </div>
          <div className="flex items-center gap-3">
            <span className="w-20">结束：</span>
            <input type="text" value={local.endDate} onChange={(e) => setLocal({ ...local, endDate: e.target.value })} className="px-2 py-1 border rounded-md w-full" />
          </div>
          <div className="flex items-center gap-3">
            <span className="w-20">天数：</span>
            <input type="number" value={local.days} onChange={(e) => setLocal({ ...local, days: Number(e.target.value) })} className="px-2 py-1 border rounded-md w-24" />
          </div>
          <div>
            <span className="w-20 block">原因：</span>
            <textarea value={local.reason} onChange={(e) => setLocal({ ...local, reason: e.target.value })} className="w-full px-2 py-1 border rounded-md" rows={3} />
          </div>
        </div>
      </div>
    )
  }

  // 可编辑的确认卡组件：会议
  const ParsedMeetingEditor: React.FC<{
    parsed: any
    onConfirm: (p: any) => void
  }> = ({ parsed, onConfirm }) => {
    const [local, setLocal] = useState({
      time: parsed.time ?? '',
      location: parsed.location ?? '',
      topic: parsed.topic ?? ''
    })
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleConfirm = () => {
      setIsSubmitting(true)
      onConfirm(local)
    }

    return (
      <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold text-green-900 flex items-center gap-2">
            <Calendar size={18} /> 会议预约确认
          </h4>
          <div className="flex gap-2">
            <button
              onClick={handleConfirm}
              disabled={isSubmitting}
              className={`px-3 py-1 bg-green-600 text-white rounded-md text-sm ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isSubmitting ? '已提交' : '确认预约'}
            </button>
          </div>
        </div>
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <span className="w-20">时间：</span>
            <input type="text" value={local.time} onChange={(e) => setLocal({ ...local, time: e.target.value })} className="px-2 py-1 border rounded-md w-full" />
          </div>
          <div className="flex items-center gap-3">
            <span className="w-20">地点：</span>
            <input type="text" value={local.location} onChange={(e) => setLocal({ ...local, location: e.target.value })} className="px-2 py-1 border rounded-md w-full" />
          </div>
          <div>
            <span className="w-20 block">主题：</span>
            <input type="text" value={local.topic} onChange={(e) => setLocal({ ...local, topic: e.target.value })} className="w-full px-2 py-1 border rounded-md" />
          </div>
        </div>
      </div>
    )
  }

  const renderParsed = (msg: Message) => {
    if (!msg.parsed || !msg.intent) return null

    const applyEdit = (updated: any) => {
      setMessages(prev => prev.map(m => (m.id === msg.id ? { ...m, parsed: { ...m.parsed, ...updated } } : m)))
    }

    if (msg.intent === 'leave') {
      return <ParsedLeaveEditor
        parsed={msg.parsed}
        onConfirm={(p) => {
          applyEdit(p)
          handleConfirmLeave(p)
        }}
      />
    }

    if (msg.intent === 'travel') {
      // ParsedTravelEditor inline
      const ParsedTravelEditor: React.FC<{ parsed: any; onConfirm: (p: any) => void }> = ({ parsed, onConfirm }) => {
        const [local, setLocal] = useState({
          reason: parsed.reason || '',
          location: parsed.location || '',
          startDate: parsed.startDate || '',
          endDate: parsed.endDate || '',
          days: parsed.days || 1,
          budget: parsed.budget || {
            hotelPerNight: 0,
            transportRound: 0,
            mealPerDay: 0,
            subsidyPerDay: 0,
            other: 0,
            accommodation: 0,
            transportation: 0,
            meal: 0,
            subsidy: 0,
            estimatedTotal: 0
          }
        })
        const [isSubmitting, setIsSubmitting] = useState(false)

        // 计算总费用
        const calculateTotal = () => {
          const accommodation = local.budget.accommodation
          const transportation = local.budget.transportation
          const meal = local.budget.meal
          const subsidy = local.budget.subsidy
          const other = local.budget.other
          return accommodation + transportation + meal + subsidy + other
        }

        const handleLocationChange = (location: string) => {
          setLocal({ ...local, location })

          // 根据城市自动填充费用标准
          if (location && local.days) {
            const nights = Math.max(0, local.days - 1)
            const budget = local.budget

            // 城市标准映射
            const cityRates: Record<string, { hotel: number; transport: number; meal: number; subsidy: number }> = {
              上海: { hotel: 600, transport: 550, meal: 150, subsidy: 200 },
              北京: { hotel: 700, transport: 600, meal: 160, subsidy: 220 },
              广州: { hotel: 500, transport: 520, meal: 140, subsidy: 180 },
              深圳: { hotel: 550, transport: 530, meal: 145, subsidy: 190 },
              杭州: { hotel: 450, transport: 480, meal: 130, subsidy: 170 },
              成都: { hotel: 400, transport: 450, meal: 120, subsidy: 160 },
              武汉: { hotel: 380, transport: 420, meal: 115, subsidy: 150 },
              南京: { hotel: 420, transport: 460, meal: 125, subsidy: 160 },
              西安: { hotel: 350, transport: 400, meal: 110, subsidy: 140 },
              重庆: { hotel: 360, transport: 410, meal: 115, subsidy: 150 }
            }

            const rate = cityRates[location]
            if (rate) {
              setLocal({
                ...local,
                budget: {
                  ...budget,
                  hotelPerNight: rate.hotel,
                  transportRound: rate.transport,
                  mealPerDay: rate.meal,
                  subsidyPerDay: rate.subsidy,
                  accommodation: nights * rate.hotel,
                  transportation: rate.transport,
                  meal: local.days * rate.meal,
                  subsidy: local.days * rate.subsidy,
                  estimatedTotal: nights * rate.hotel + rate.transport + local.days * rate.meal + local.days * rate.subsidy + budget.other
                }
              })
            }
          }
        }

        const handleDaysChange = (days: number) => {
          setLocal({ ...local, days })

          // 根据天数重新计算费用
          if (local.location && days) {
            const nights = Math.max(0, days - 1)
            const budget = local.budget

            const cityRates: Record<string, { hotel: number; transport: number; meal: number; subsidy: number }> = {
              上海: { hotel: 600, transport: 550, meal: 150, subsidy: 200 },
              北京: { hotel: 700, transport: 600, meal: 160, subsidy: 220 },
              广州: { hotel: 500, transport: 520, meal: 140, subsidy: 180 },
              深圳: { hotel: 550, transport: 530, meal: 145, subsidy: 190 },
              杭州: { hotel: 450, transport: 480, meal: 130, subsidy: 170 },
              成都: { hotel: 400, transport: 450, meal: 120, subsidy: 160 },
              武汉: { hotel: 380, transport: 420, meal: 115, subsidy: 150 },
              南京: { hotel: 420, transport: 460, meal: 125, subsidy: 160 },
              西安: { hotel: 350, transport: 400, meal: 110, subsidy: 140 },
              重庆: { hotel: 360, transport: 410, meal: 115, subsidy: 150 }
            }

            const rate = cityRates[local.location]
            if (rate) {
              setLocal({
                ...local,
                budget: {
                  ...budget,
                  accommodation: nights * rate.hotel,
                  meal: days * rate.meal,
                  subsidy: days * rate.subsidy,
                  estimatedTotal: nights * rate.hotel + budget.transportation + days * rate.meal + days * rate.subsidy + budget.other
                }
              })
            }
          }
        }

        const handleStartDateChange = (startDate: string) => {
          setLocal({ ...local, startDate })

          // 如果有结束日期，重新计算天数
          if (startDate && local.endDate) {
            const s = new Date(startDate)
            const e = new Date(local.endDate)
            const diff = Math.round((e.getTime() - s.getTime()) / (24 * 3600 * 1000)) + 1
            const days = Math.max(1, diff)
            handleDaysChange(days)
          }
        }

        const handleEndDateChange = (endDate: string) => {
          setLocal({ ...local, endDate })

          // 如果有开始日期，重新计算天数
          if (local.startDate && endDate) {
            const s = new Date(local.startDate)
            const e = new Date(endDate)
            const diff = Math.round((e.getTime() - s.getTime()) / (24 * 3600 * 1000)) + 1
            const days = Math.max(1, diff)
            handleDaysChange(days)
          }
        }

        const handleConfirm = () => {
          setIsSubmitting(true)
          onConfirm(local)
        }

        return (
          <div className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-amber-900">出差申请确认</h4>
              <div className="flex gap-2">
                <button
                  onClick={handleConfirm}
                  disabled={isSubmitting}
                  className={`px-3 py-1 bg-amber-600 text-white rounded-md text-sm ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isSubmitting ? '已提交' : '确认提交'}
                </button>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <span className="w-24">事由：</span>
                <input value={local.reason} onChange={(e) => setLocal({ ...local, reason: e.target.value })} className="px-2 py-1 border rounded-md w-full" />
              </div>
              <div className="flex items-center gap-3">
                <span className="w-24">地点：</span>
                <input
                  value={local.location}
                  onChange={(e) => handleLocationChange(e.target.value)}
                  list="city-list"
                  className="px-2 py-1 border rounded-md w-full"
                />
                <datalist id="city-list">
                  <option value="上海" />
                  <option value="北京" />
                  <option value="广州" />
                  <option value="深圳" />
                  <option value="杭州" />
                  <option value="成都" />
                  <option value="武汉" />
                  <option value="南京" />
                  <option value="西安" />
                  <option value="重庆" />
                </datalist>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-24">出发日期：</span>
                  <input
                    type="date"
                    value={local.startDate}
                    onChange={(e) => handleStartDateChange(e.target.value)}
                    className="px-2 py-1 border rounded-md"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-24">返回日期：</span>
                  <input
                    type="date"
                    value={local.endDate}
                    onChange={(e) => handleEndDateChange(e.target.value)}
                    className="px-2 py-1 border rounded-md"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-24">预计天数：</span>
                <input
                  type="number"
                  value={local.days}
                  onChange={(e) => handleDaysChange(Number(e.target.value))}
                  className="px-2 py-1 border rounded-md w-24"
                />
              </div>

              {/* 费用明细区域 */}
              <div className="p-3 bg-white border rounded-md">
                <div className="text-sm font-medium mb-3 text-gray-800">费用预估（根据差旅标准自动计算）</div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">住宿费：</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-xs">{local.budget.hotelPerNight > 0 ? `${local.budget.hotelPerNight}/晚 × ${Math.max(0, local.days - 1)}晚` : '-'}</span>
                      <span className="font-medium w-20 text-right">{local.budget.accommodation} 元</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">交通费（往返）：</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-xs">{local.budget.transportRound > 0 ? '按标准' : '-'}</span>
                      <span className="font-medium w-20 text-right">{local.budget.transportation} 元</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">餐费：</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-xs">{local.budget.mealPerDay > 0 ? `${local.budget.mealPerDay}/天 × ${local.days}天` : '-'}</span>
                      <span className="font-medium w-20 text-right">{local.budget.meal} 元</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">补贴费：</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-xs">{local.budget.subsidyPerDay > 0 ? `${local.budget.subsidyPerDay}/天 × ${local.days}天` : '-'}</span>
                      <span className="font-medium w-20 text-right">{local.budget.subsidy} 元</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">其他费用：</span>
                    <input
                      type="number"
                      value={local.budget.other || 0}
                      onChange={(e) => {
                        const other = Number(e.target.value)
                        setLocal({
                          ...local,
                          budget: {
                            ...local.budget,
                            other,
                            estimatedTotal: calculateTotal()
                          }
                        })
                      }}
                      className="w-24 px-2 py-1 border rounded-md text-right text-xs"
                      placeholder="0"
                    />
                  </div>
                  <div className="border-t border-gray-200 pt-2 mt-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-800">预计总额：</span>
                      <span className="font-bold text-amber-600 text-base">{calculateTotal()} 元</span>
                    </div>
                  </div>
                </div>
              </div>
              {msg.parsed && msg.parsed.conflicts && msg.parsed.conflicts.length > 0 && (
                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
                  检测到日程冲突：{msg.parsed.conflicts.map((c: any) => `${c.title}(${c.start.split('T')[0]})`).join('；')} 。是否调整出差时间？
                </div>
              )}
            </div>
          </div>
        )
      }

      return <ParsedTravelEditor
        parsed={msg.parsed}
        onConfirm={(p) => {
          applyEdit(p)
          handleConfirmTravel(p)
        }}
      />
    }

    if (msg.intent === 'meeting') {
      return <ParsedMeetingEditor
        parsed={msg.parsed}
        onConfirm={(p) => {
          applyEdit(p)
          handleConfirmMeeting(p)
        }}
      />
    }

    return null
  }

  return (
    <div className="h-full bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="h-full max-w-4xl mx-auto px-4 flex flex-col">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-gray-800 mb-1">AI助手</h1>
          <p className="text-gray-600">输入一句话，我会自动识别并触发请假或会议预约功能。病假、婚假、产假需要上传附件。</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden h-full flex flex-col">
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-gray-50 to-white">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex max-w-[80%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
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

                  <div className={`px-4 py-3 rounded-2xl ${message.role === 'user' ? 'bg-blue-600 text-white rounded-br-md' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md shadow-sm'}`}>
                    <div className="whitespace-pre-line">{message.content}</div>
                    {message.parsed && renderParsed(message)}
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

          <div className="border-t border-gray-200 p-4 bg-white">
            {attachments.length > 0 && (
              <div className="mb-3 flex items-center gap-3">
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
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                placeholder="请在此输入，例如：明天请假1天事假"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex items-center gap-2">
                <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} multiple accept="image/*,.pdf" />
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
                  <Send size={18} /> 发送
                </button>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="text-xs text-gray-500">快速输入:</span>
              {['明天请假1天事假', '下周一上午10点在A栋3楼会议室开会', '年假5天回老家', '调休2天处理私事'].map((s) => (
                <button key={s} onClick={() => { setInputValue(s); setTimeout(() => handleSend(), 120) }} className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors">{s}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UnifiedChat
