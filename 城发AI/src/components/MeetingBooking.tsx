import React, { useState, useEffect } from 'react'
import { extractMeetingInfo, MeetingInfo } from '../utils/meetingExtractor'

const MeetingBooking: React.FC<{ initialInput?: string }> = ({ initialInput }) => {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<MeetingInfo | null>(null)

  const handleParse = () => {
    if (!input.trim()) return
    const r = extractMeetingInfo(input)
    setResult(r)
  }

  const handleClear = () => {
    setInput('')
    setResult(null)
  }

  // 支持 initialInput 自动解析
  useEffect(() => {
    if (initialInput && initialInput.trim()) {
      setInput(initialInput)
      setTimeout(() => {
        handleParse()
      }, 200)
    }
  }, [initialInput])

  return (
    <div className="mb-8 max-w-4xl mx-auto px-4">
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-semibold mb-3">会议室预约解析 📝</h2>
        <p className="text-sm text-gray-600 mb-4">输入你的预约文字，我会尝试提取时间、地点和主题。</p>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={3}
          placeholder={`例如：明天下午3点在301会议室开项目评审会`}
          className="w-full p-3 border border-gray-200 rounded-md mb-3"
        />
        <div className="flex gap-3">
          <button onClick={handleParse} className="px-4 py-2 bg-blue-600 text-white rounded-md">解析</button>
          <button onClick={handleClear} className="px-4 py-2 border rounded-md">清空</button>
        </div>

        {result && (
          <div className="mt-4 p-4 bg-gray-50 rounded-md border border-gray-200">
            <div className="mb-2"><strong>原始输入：</strong>{result.rawInput}</div>
            <div className="mb-1"><strong>时间：</strong>{result.time ?? '未识别'}</div>
            <div className="mb-1"><strong>地点：</strong>{result.location ?? '未识别'}</div>
            <div className="mb-1"><strong>主题：</strong>{result.topic ?? '未识别'}</div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MeetingBooking
