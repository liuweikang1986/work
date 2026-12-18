import React, { useState } from 'react'
import { extractMeetingInfo } from '../utils/meetingExtractor'
import { extractLeaveRequest } from '../utils/leaveExtractor'
import MeetingBooking from './MeetingBooking'
import LeaveRequestChat from './LeaveRequestChat'

type Intent = 'leave' | 'meeting' | 'unknown'

function detectIntent(text: string): Intent {
  const t = text.toLowerCase()
  // 会议相关关键词优先
  const meetingKeywords = ['会议', '会议室', '开会', '召开', '主楼', '会议厅']
  const leaveKeywords = ['请假', '请假天', '想请假', '病假', '事假']

  let meetingScore = 0
  let leaveScore = 0

  for (const k of meetingKeywords) if (t.includes(k)) meetingScore++
  for (const k of leaveKeywords) if (t.includes(k)) leaveScore++

  // 含时间+地点的往会议倾斜
  if (/[0-9]{1,2}点|上午|下午|[0-9]{1,2}月|会议室/.test(t)) meetingScore++
  if (/\d+天|半天|请假/.test(t)) leaveScore++

  if (meetingScore > leaveScore && meetingScore > 0) return 'meeting'
  if (leaveScore > meetingScore && leaveScore > 0) return 'leave'
  // 兜底规则：如果包含'会议'关键字优先会议
  if (meetingScore === leaveScore && meetingScore > 0 && t.includes('会议')) return 'meeting'

  return 'unknown'
}

const UnifiedAssistant: React.FC = () => {
  const [input, setInput] = useState('')
  const [intent, setIntent] = useState<Intent | null>(null)
  const [meetingResult, setMeetingResult] = useState<any | null>(null)
  const [leaveResult, setLeaveResult] = useState<any | null>(null)
  const [openMeeting, setOpenMeeting] = useState(false)
  const [openLeave, setOpenLeave] = useState(false)

  const handleParse = () => {
    if (!input.trim()) return
    const detected = detectIntent(input)
    setIntent(detected)

    if (detected === 'meeting') {
      const r = extractMeetingInfo(input)
      setMeetingResult(r)
      setLeaveResult(null)
      // 自动打开会议组件以便进一步操作
      setOpenMeeting(true)
      setOpenLeave(false)
    } else if (detected === 'leave') {
      const r = extractLeaveRequest(input)
      setLeaveResult(r)
      setMeetingResult(null)
      setOpenLeave(true)
      setOpenMeeting(false)
    } else {
      setMeetingResult(null)
      setLeaveResult(null)
      setOpenLeave(false)
      setOpenMeeting(false)
    }
  }

  const handleClear = () => {
    setInput('')
    setIntent(null)
    setMeetingResult(null)
    setLeaveResult(null)
    setOpenLeave(false)
    setOpenMeeting(false)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 mb-6">
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-semibold mb-3">智能助手 (请假 / 会议) 🤖</h2>
        <p className="text-sm text-gray-600 mb-3">输入一句话，系统会根据语义判断并触发相应功能。</p>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={2}
          placeholder={`例如：明天请假1天事假 或 明天下午3点在301会议室开项目评审会`}
          className="w-full p-3 border border-gray-200 rounded-md mb-3"
        />
        <div className="flex gap-3 mb-4">
          <button onClick={handleParse} className="px-4 py-2 bg-blue-600 text-white rounded-md">解析并触发</button>
          <button onClick={handleClear} className="px-4 py-2 border rounded-md">清空</button>
        </div>

        {intent === 'meeting' && meetingResult && (
          <div className="mb-4 p-3 bg-green-50 rounded-md border border-green-200">
            <div className="mb-1"><strong>已识别为：会议</strong></div>
            <div className="text-sm">时间：{meetingResult.time ?? '未识别'}</div>
            <div className="text-sm">地点：{meetingResult.location ?? '未识别'}</div>
            <div className="text-sm">主题：{meetingResult.topic ?? '未识别'}</div>
            <div className="mt-2">
              <button onClick={() => setOpenMeeting(true)} className="px-3 py-1 mt-2 bg-blue-500 text-white rounded-md">打开会议助手</button>
            </div>
          </div>
        )}

        {intent === 'leave' && leaveResult && (
          <div className="mb-4 p-3 bg-yellow-50 rounded-md border border-yellow-200">
            <div className="mb-1"><strong>已识别为：请假</strong></div>
            <div className="text-sm">类型：{leaveResult.type ?? '未识别'}</div>
            <div className="text-sm">开始：{leaveResult.startDate ?? '未识别'}</div>
            <div className="text-sm">天数：{leaveResult.days ?? '未识别'}</div>
            <div className="mt-2">
              <button onClick={() => setOpenLeave(true)} className="px-3 py-1 mt-2 bg-blue-500 text-white rounded-md">打开请假助手</button>
            </div>
          </div>
        )}

      </div>

      {/* 下面直接展示对应助手，传入 initialInput 以便自动填充 */}
      {openMeeting && <MeetingBooking initialInput={input} />}
      {openLeave && <LeaveRequestChat initialInput={input} />}
    </div>
  )
}

export default UnifiedAssistant
