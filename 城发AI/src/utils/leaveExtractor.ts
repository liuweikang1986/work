export interface LeaveRequest {
  startDate?: string
  endDate?: string
  days?: number
  type?: string
  reason?: string
  [key: string]: any
}

export function extractLeaveRequest(text: string): LeaveRequest {
  const parsed: LeaveRequest = {}

  // 解析请假类型
  const typePatterns: Array<{ pattern: RegExp; value: string }> = [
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

  // 解析日期并计算 startDate/endDate
  function zero(n: number) { return n < 10 ? `0${n}` : `${n}` }
  function formatDate(d: Date) { return `${d.getFullYear()}-${zero(d.getMonth()+1)}-${zero(d.getDate())}` }

  function parseChineseDate(text: string, base = new Date()): Date | null {
    text = text.trim()
    const today = new Date(base.getFullYear(), base.getMonth(), base.getDate())
    if (/^今天|今日/i.test(text)) return new Date(today)
    if (/^明天|明日/i.test(text)) { const d = new Date(today); d.setDate(d.getDate()+1); return d }
    if (/^后天/i.test(text)) { const d = new Date(today); d.setDate(d.getDate()+2); return d }
    const ymd = /([0-9]{4})年([0-9]{1,2})月([0-9]{1,2})日?/.exec(text)
    if (ymd) return new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]))
    const md = /([0-9]{1,2})月([0-9]{1,2})日?/.exec(text)
    if (md) return new Date(base.getFullYear(), Number(md[1]) - 1, Number(md[2]))
    const w = /(?:下周|本周|周|星期|礼拜)?([一二三四五六日天])/.exec(text)
    if (w) {
      const map: any = { 一:1, 二:2, 三:3, 四:4, 五:5, 六:6, 日:0, 天:0 }
      const target = map[w[1]]
      if (typeof target === 'number') {
        const cur = today.getDay()
        const prefix = /下周/.test(text) ? 'next' : /本周/.test(text) ? 'this' : 'nearest'
        let delta = 0
        if (prefix === 'next') delta = (7 - cur) + target
        else if (prefix === 'this') { delta = target - cur; if (delta < 0) delta += 7 }
        else { delta = target - cur; if (delta <= 0) delta += 7 }
        const d = new Date(today)
        d.setDate(d.getDate() + delta)
        return d
      }
    }
    return null
  }

  // 优先提取天数
  const daysPattern = /(\d+(?:\.5)?)\s*[天日]/i
  const daysMatch = text.match(daysPattern)
  if (daysMatch) parsed.days = parseFloat(daysMatch[1])
  else if (/半天/i.test(text)) parsed.days = 0.5
  else if (/请假|请假天|想请假/i.test(text)) parsed.days = 1

  // 提取显式日期词
  const datePattern = /(\d{4}年\d{1,2}月\d{1,2}日)|(\d{1,2}月\d{1,2}日)|今天|明天|后天|下周[一二三四五六日]|本周[一二三四五六日]|周[一二三四五六日]|星期[一二三四五六日]/i
  const dateMatch = text.match(datePattern)
  let start: Date | null = null
  if (dateMatch) {
    start = parseChineseDate(dateMatch[0])
  }

  if (!start) {
    // try keyword like 明天请假... appearing alongside
    const kw = /(今天|明天|后天|下周[一二三四五六日]|本周[一二三四五六日]|周[一二三四五六日]|星期[一二三四五六日])/i.exec(text)
    if (kw) start = parseChineseDate(kw[0])
  }

  if (start) {
    parsed.startDate = formatDate(start)
    const days = parsed.days ?? 1
    const end = new Date(start)
    end.setDate(end.getDate() + Math.max(0, Math.round(days) - 1))
    parsed.endDate = formatDate(end)
  }

  

  // 解析原因
  const reasonPatterns = [/因为|由于|原因|理由[:：]\s*([^.。]+)/i]
  for (const p of reasonPatterns) {
    const m = p.exec(text)
    if (m && m[1]) {
      parsed.reason = m[1].trim()
      break
    }
  }

  if (!parsed.reason) parsed.reason = '个人原因'

  return parsed
}
