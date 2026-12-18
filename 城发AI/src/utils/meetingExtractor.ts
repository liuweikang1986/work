export interface MeetingInfo {
  time?: string | null
  date?: string | null
  location?: string | null
  topic?: string | null
  rawInput: string
}

function firstMatch(text: string, patterns: RegExp[]): string | null {
  for (const p of patterns) {
    const m = p.exec(text)
    if (m && m[1]) return m[1].trim()
  }
  return null
}

function zero(num: number) { return num < 10 ? `0${num}` : `${num}` }

function formatDate(d: Date) {
  return `${d.getFullYear()}-${zero(d.getMonth()+1)}-${zero(d.getDate())}`
}

function parseTimeToken(token: string): string | null {
  if (!token) return null
  token = token.replace(/\s+/g, '')
  // 10:30, 10点30分, 10点
  const hms = /([0-9]{1,2})[:：]([0-9]{1,2})/.exec(token)
  if (hms) return `${zero(parseInt(hms[1],10))}:${zero(parseInt(hms[2],10))}`

  const hOnly = /([0-9]{1,2})点(?:([0-9]{1,2})分?)?/.exec(token)
  if (hOnly) {
    let h = parseInt(hOnly[1], 10)
    const m = hOnly[2] ? parseInt(hOnly[2], 10) : 0
    if (/下午|晚|晚上/.test(token) && h < 12) h += 12
    if (/上午|早上|中午/.test(token) && h === 12) h = 12
    return `${zero(h)}:${zero(m)}`
  }

  // 上午10点 等含有上午/下午标识
  const kw = /(上午|下午|中午|晚上)\s*([0-9]{1,2})点(?:([0-9]{1,2})分?)?/.exec(token)
  if (kw) {
    let h = parseInt(kw[2], 10)
    const m = kw[3] ? parseInt(kw[3], 10) : 0
    if (kw[1] === '下午' || kw[1] === '晚上') {
      if (h < 12) h += 12
    }
    return `${zero(h)}:${zero(m)}`
  }

  return null
}

function parseChineseDate(text: string, base = new Date()): Date | null {
  text = text.trim()
  const today = new Date(base.getFullYear(), base.getMonth(), base.getDate())
  if (/^今天|今日/i.test(text)) return new Date(today)
  if (/^明天|明日/i.test(text)) { const d = new Date(today); d.setDate(d.getDate()+1); return d }
  if (/^后天/i.test(text)) { const d = new Date(today); d.setDate(d.getDate()+2); return d }

  // yyyy年MM月dd
  const ymd = /([0-9]{4})年([0-9]{1,2})月([0-9]{1,2})日?/.exec(text)
  if (ymd) return new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]))

  const md = /([0-9]{1,2})月([0-9]{1,2})日?/.exec(text)
  if (md) return new Date(base.getFullYear(), Number(md[1]) - 1, Number(md[2]))

  // 周/星期/礼拜
  const w = /(?:下周|本周|周|星期|礼拜)?([一二三四五六日天])/.exec(text)
  if (w) {
    const map: any = { 一:1, 二:2, 三:3, 四:4, 五:5, 六:6, 日:0, 天:0 }
    const target = map[w[1]]
    if (typeof target === 'number') {
      const cur = today.getDay()
      const prefix = /下周/.test(text) ? 'next' : /本周/.test(text) ? 'this' : 'nearest'
      let delta = 0
      if (prefix === 'next') {
        delta = (7 - cur) + target
      } else if (prefix === 'this') {
        delta = target - cur
        if (delta < 0) delta += 7
      } else {
        // nearest occurrence (if earlier in week, pick next week)
        delta = target - cur
        if (delta <= 0) delta += 7
      }
      const d = new Date(today)
      d.setDate(d.getDate() + delta)
      return d
    }
  }

  return null
}

export function extractTime(text: string): string | null {
  // Try to capture date token + time token
  const dateTimePatterns: RegExp[] = [
    /([0-9]{4}年[0-9]{1,2}月[0-9]{1,2}日)\s*(上午|下午|中午|晚上)?\s*([0-9]{1,2}[:：点][0-9]{1,2})?/i,
    /(今天|明天|后天|本周[一二三四五六日]|下周[一二三四五六日]|周[一二三四五六日]|星期[一二三四五六日]|礼拜[一二三四五六日])\s*(上午|下午|中午|晚上)?\s*([0-9]{1,2}[:：点]?[0-9]{0,2})?/i,
    /([0-9]{1,2}月[0-9]{1,2}日)\s*(上午|下午|中午|晚上)?\s*([0-9]{1,2}[:：点]?[0-9]{0,2})?/i,
    /([0-9]{1,2}[:：][0-9]{1,2})/i,
    /([0-9]{1,2}点(?:[0-9]{1,2}分?)?)/i,
  ]

  for (const p of dateTimePatterns) {
    const m = p.exec(text)
    if (m) {
      // m groups vary; just return the matched substring formatted if possible
      const matched = m[0]
      // try to extract explicit time
      const time = parseTimeToken(m[3] || m[2] || m[1] || matched)
      // try to extract date
      const date = parseChineseDate(m[1] || m[2] || matched)
      if (date) {
        if (time) return `${formatDate(date)} ${time}`
        return `${formatDate(date)}`
      }
      if (time) return time
      return matched
    }
  }

  return firstMatch(text, [/[0-9]{1,2}点[0-9]{0,2}分?/i, /[0-9]{1,2}[:：][0-9]{1,2}/i])
}

export function extractLocation(text: string): string | null {
  const patterns: RegExp[] = [
    /([A-Z]栋?\s*[0-9]+楼?\s*[0-9]*号?会议室)/i,
    /([0-9]+[号]?会议室)/i,
    /([A-Z][0-9]+会议室)/i,
    /([A-Z][0-9]+)/i,
    /(第?[一二三四五六七八九十]+会议室)/i,
    /([A-Z]栋?\s*[0-9]+楼?\s*[0-9]+[室房])/i,
    /([0-9]+楼\s*[0-9]+[室房])/i,
    /((?:办公楼|综合楼|主楼|副楼|东楼|西楼|南楼|北楼)\s*[0-9]+[室房]?)/i,
    /(?:在|到|去)\s*([^，。,\s]{2,10}(?:会议室|室|楼|厅|中心))/i,
  ]

  for (const p of patterns) {
    const m = p.exec(text)
    if (m && m[1]) {
      return m[1].replace(/^[在到去]\s*/i, '').trim()
    }
  }

  // 关键词查找上下文
  const keywords = ['地点', '位置', '在哪', '哪里', '会议室', '地方']
  for (const k of keywords) {
    const idx = text.indexOf(k)
    if (idx >= 0) {
      const ctx = text.substring(Math.max(0, idx - 20), idx + 30)
      for (const p of patterns) {
        const m = p.exec(ctx)
        if (m && m[1]) return m[1].replace(/^[在到去]\s*/i, '').trim()
      }
    }
  }

  return null
}

export function extractTopic(text: string): string | null {
  const patterns: RegExp[] = [
    /"([^"]{2,30})"/i,
    /'([^']{2,30})'/i,
    /(?:主题|议题|关于|讨论|内容)(?:是|为|：|:)\s*([^，。,\s]{2,30})/i,
    /((?:周会|月会|季度会|年会|项目|培训|评审|汇报|分享|研讨|座谈)[会]?)/i,
    /(?:召开|举行|进行|开展)\s*([^，。,的]{2,20}(?:会议|讨论|培训|活动))/i,
  ]

  for (const p of patterns) {
    const m = p.exec(text)
    if (m && m[1]) {
      const t = m[1].trim()
      if (t.length >= 2) return t
    }
  }

  const keywords = ['主题', '议题', '讨论', '关于', '内容']
  for (const k of keywords) {
    const idx = text.indexOf(k)
    if (idx >= 0) {
      const after = text.substring(idx, idx + 50)
      const m = /[:：]\s*([^，。,\s]{2,30})/.exec(after)
      if (m && m[1]) return m[1].trim()
    }
  }

  return null
}

export function extractMeetingInfo(input: string): MeetingInfo {
  const time = extractTime(input)
  // If time contains a date+time like YYYY-MM-DD HH:MM or YYYY-M-D
  let date: string | null = null
  if (time && /\d{4}-\d{2}-\d{2}/.test(time)) {
    date = time.split(' ')[0]
  }

  return {
    rawInput: input,
    time: time ?? null,
    date: date,
    location: extractLocation(input),
    topic: extractTopic(input),
  }
}
