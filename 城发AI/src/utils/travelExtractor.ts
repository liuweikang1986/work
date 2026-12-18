// 简易出差解析器，解析出出差事由、起止日期、地点、预计天数、预算与日程冲突提示
export interface TravelRequest {
  raw?: string
  reason?: string
  startDate?: string
  endDate?: string
  days?: number
  location?: string
  budget?: {
    hotelPerNight?: number
    transportRound?: number
    mealPerDay?: number
    subsidyPerDay?: number
    other?: number
    estimatedTotal?: number
    accommodation?: number
    transportation?: number
    meal?: number
    subsidy?: number
  }
  conflicts?: Array<{ title: string; start: string; end: string }>
}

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

function formatDate(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// 将中文相对日期（如 下周二、本周三）解析为 Date
function parseChineseDay(token: string, now = new Date()): Date | null {
  token = token.trim()
  const weekdays: Record<string, number> = { '周一': 1, '周二': 2, '周三': 3, '周四': 4, '周五': 5, '周六': 6, '周日': 0, '星期一': 1, '星期二': 2, '星期三': 3, '星期四': 4, '星期五': 5, '星期六': 6, '星期日': 0 }

  // 下周X
  const m = token.match(/下周|下个周|下星期\s*(星期|周)?\s*([一二三四五六日天])/) 
  if (m) {
    const chinese = token.replace(/.*?(星期|周)?/, '')
    const map: Record<string, number> = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '日': 0, '天': 0 }
    const target = map[chinese[0]]
    if (target === undefined) return null
    // get next week's target
    const d = new Date(now)
    const daysUntil = ((7 - d.getDay() + target) % 7) + 7
    d.setDate(d.getDate() + daysUntil)
    return d
  }

  // 本周/下周简单匹配
  for (const k of Object.keys(weekdays)) {
    if (token.includes(k)) {
      const target = weekdays[k]
      const d = new Date(now)
      let delta = (target - d.getDay() + 7) % 7
      if (token.includes('下') || token.includes('下周') || token.includes('下星期')) delta += 7
      if (delta === 0 && token.includes('下')) delta = 7
      d.setDate(d.getDate() + delta)
      return d
    }
  }

  // 绝对日期 yyyy-mm-dd 或 M月D日
  const absYMD = token.match(/(\d{4})[年\-/](\d{1,2})[月\-/](\d{1,2})/)
  if (absYMD) {
    const d = new Date(Number(absYMD[1]), Number(absYMD[2]) - 1, Number(absYMD[3]))
    return d
  }
  const md = token.match(/(\d{1,2})月(\d{1,2})日/)
  if (md) {
    const year = now.getFullYear()
    return new Date(year, Number(md[1]) - 1, Number(md[2]))
  }

  if (token.includes('明天')) {
    const d = new Date(now); d.setDate(d.getDate() + 1); return d
  }
  if (token.includes('后天')) {
    const d = new Date(now); d.setDate(d.getDate() + 2); return d
  }

  return null
}

// 解析文本中的日期范围和地点、事由
export function extractTravelRequest(text: string, now = new Date()): TravelRequest {
  const parsed: TravelRequest = { raw: text }

  // 解析地点（城市）- 增强匹配模式
  const cityPatterns = [
    /去\s*([\u4e00-\u9fa5]{2,5})/,
    /到\s*([\u4e00-\u9fa5]{2,5})/,
    /前往\s*([\u4e00-\u9fa5]{2,5})/,
    /(\w{2,5})出差/,
    /去(\w{2,5})拜访/
  ]

  for (const pattern of cityPatterns) {
    const match = text.match(pattern)
    if (match) {
      // 排除掉非城市词汇
      const city = match[1] || match[0]
      const nonCityWords = ['客户', '公司', '会议', '项目', '团队', '部门', '总部', '分公司']
      if (!nonCityWords.some(w => city.includes(w))) {
        parsed.location = city.replace(/，|,|。|拜访|出差/g, '').trim()
        break
      }
    }
  }

  // 解析事由（参加.../开会/客户会议/拜访客户）- 增强识别
  const reasonPatterns = [
    /参加([\u4e00-\u9fa5\w\s]+)/,
    /去([\u4e00-\u9fa5\w\s]+)参加/,
    /出差.*?去?([\u4e00-\u9fa5\w\s]+)/,
    /拜访([\u4e00-\u9fa5\w\s]+)/,
    /([\u4e00-\u9fa5]{2,8}会议|客户会议|商务拜访|培训|市场调研|项目沟通|业务洽谈)/
  ]

  for (const pattern of reasonPatterns) {
    const match = text.match(pattern)
    if (match) {
      const reason = (match[1] || match[0] || '').replace(/，|,|。|到|去|出发|返回/g, '').trim()
      if (reason && reason.length > 0) {
        parsed.reason = reason
        break
      }
    }
  }

  // 解析范围 like 下周二到周五 / 下周二到周五 - 增强模式
  const rangePatterns = [
    /(下周[一二三四五六日天]|下个周[一二三四五六日天]|本周[一二三四五六日天]|[本下]周[一二三四五六日天]|明天|后天|\d{1,2}月\d{1,2}日)\s*(?:到|到达|至|\-|—|返回)\s*(下周[一二三四五六日天]|本周[一二三四五六日天]|[\d]{1,2}月[\d]{1,2}日|周[一二三四五六日天])/,
    /(下周[一二三四五六日天]|下个周[一二三四五六日天]|本周[一二三四五六日天]|明天|后天|\d{1,2}月\d{1,2}日)\s*(?:到|到达|至|\-|—)\s*(?:周五|周四|周三|周二|周一)/
  ]

  for (const pattern of rangePatterns) {
    const rangeMatch = text.match(pattern)
    if (rangeMatch) {
      const startTok = rangeMatch[1]
      const endTok = rangeMatch[2]
      const s = parseChineseDay(startTok, now)
      const e = endTok ? parseChineseDay(endTok, now) : null

      if (s) {
        parsed.startDate = formatDate(s)
        // 如果结束日期是"周五"这种相对日期，需要结合开始日期计算
        if (endTok && endTok.includes('周') && !e) {
          const weekdayMap: Record<string, number> = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '日': 0, '天': 0 }
          const weekdayChar = endTok.replace(/周|星期/g, '')
          const targetWeekday = weekdayMap[weekdayChar]
          if (targetWeekday !== undefined) {
            const startDate = new Date(parsed.startDate)
            let daysToAdd = (targetWeekday - startDate.getDay() + 7) % 7
            if (daysToAdd === 0) daysToAdd = 0 // 如果就是当天，保持当天
            const endDate = new Date(startDate)
            endDate.setDate(startDate.getDate() + daysToAdd)
            parsed.endDate = formatDate(endDate)
          }
        } else if (e) {
          parsed.endDate = formatDate(e)
        }

        // 如果没有返回日期，但有开始日期，尝试查找"返回"后面的日期
        if (!parsed.endDate) {
          const returnDateMatch = text.match(/返回\s*(\d{1,2}月\d{1,2}日)/)
          if (returnDateMatch) {
            const year = now.getFullYear()
            const md = returnDateMatch[1].match(/(\d{1,2})月(\d{1,2})日/)
            if (md) {
              const returnDate = new Date(year, Number(md[1]) - 1, Number(md[2]))
              parsed.endDate = formatDate(returnDate)
            }
          }
        }

        if (s && !e && !parsed.endDate && parsed.startDate) {
          // try to infer days from trailing pattern like "到周五" absent — look for 天数
          const daysMatch = text.match(/(\d+)\s*天/)
          if (daysMatch) parsed.days = Number(daysMatch[1])
        }
        break
      }
    }
  }

  // 又尝试解析类似 "1月20日到23日" 或 "1月20日到周五返回"
  const mdRangePatterns = [
    /(\d{1,2})月(\d{1,2})日\s*(?:到|至|-)\s*(\d{1,2})日/,
    /(\d{1,2})月(\d{1,2})日\s*(?:到|至|-)\s*(?:周[一二三四五六日天]|周五|周四|周三|周二|周一)/
  ]

  for (const pattern of mdRangePatterns) {
    const mdRange = text.match(pattern)
    if (mdRange) {
      const year = now.getFullYear()
      const s = new Date(year, Number(mdRange[1]) - 1, Number(mdRange[2]))
      parsed.startDate = formatDate(s)

      if (mdRange[3] && /^\d+$/.test(mdRange[3])) {
        // 如果是数字日期，如 23
        const e = new Date(year, Number(mdRange[1]) - 1, Number(mdRange[3]))
        parsed.endDate = formatDate(e)
      } else if (mdRange[3]) {
        // 如果是周五等相对日期
        const weekdayMap: Record<string, number> = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '日': 0, '天': 0 }
        const weekdayChar = mdRange[3].replace(/周|星期/g, '')
        const targetWeekday = weekdayMap[weekdayChar]
        if (targetWeekday !== undefined) {
          let daysToAdd = (targetWeekday - s.getDay() + 7) % 7
          if (daysToAdd === 0) daysToAdd = 0
          const e = new Date(s)
          e.setDate(s.getDate() + daysToAdd)
          parsed.endDate = formatDate(e)
        }
      }
      break
    }
  }

  // 解析孤立的日期如 1月20日
  if (!parsed.startDate) {
    const single = text.match(/(\d{1,2})月(\d{1,2})日/)
    if (single) {
      const year = now.getFullYear()
      const d = new Date(year, Number(single[1]) - 1, Number(single[2]))
      parsed.startDate = formatDate(d)
    }
  }

  // 尝试解析"返回"后面的日期
  if (!parsed.endDate && parsed.startDate) {
    const returnDateMatch = text.match(/返回\s*(\d{1,2}月\d{1,2}日)/)
    if (returnDateMatch) {
      const year = now.getFullYear()
      const md = returnDateMatch[1].match(/(\d{1,2})月(\d{1,2})日/)
      if (md) {
        const returnDate = new Date(year, Number(md[1]) - 1, Number(md[2]))
        parsed.endDate = formatDate(returnDate)
      }
    }
  }

  // 计算天数：如果有 start & end
  if (parsed.startDate && parsed.endDate) {
    const s = new Date(parsed.startDate)
    const e = new Date(parsed.endDate)
    const diff = Math.round((e.getTime() - s.getTime()) / (24 * 3600 * 1000)) + 1
    parsed.days = Math.max(1, diff) // 至少1天
  }

  // 预算估算
  const cityKey = parsed.location || ''
  const rate = cityRates[cityKey]
  if (rate && parsed.days) {
    const nights = Math.max(0, parsed.days - 1)
    const accommodation = nights * rate.hotel
    const transportation = rate.transport
    const meal = parsed.days * rate.meal
    const subsidy = parsed.days * rate.subsidy
    const other = 0 // 其他费用默认为0，用户可手动填写

    parsed.budget = {
      hotelPerNight: rate.hotel,
      transportRound: transportation,
      mealPerDay: rate.meal,
      subsidyPerDay: rate.subsidy,
      other,
      accommodation,
      transportation,
      meal,
      subsidy,
      estimatedTotal: accommodation + transportation + meal + subsidy + other
    }
  }

  // 简单日程冲突检测（示例：模拟已有日程）
  const sampleCalendar = [
    { title: '线上评审会', start: `${now.getFullYear()}-01-21T09:00:00`, end: `${now.getFullYear()}-01-21T10:00:00` },
    { title: '部门例会', start: `${now.getFullYear()}-01-22T14:00:00`, end: `${now.getFullYear()}-01-22T15:00:00` }
  ]
  if (parsed.startDate && parsed.endDate) {
    const s = new Date(parsed.startDate)
    const e = new Date(parsed.endDate)
    const conflicts = sampleCalendar.filter(ev => {
      const evS = new Date(ev.start)
      const evE = new Date(ev.end)
      return !(evE < s || evS > e)
    })
    if (conflicts.length) parsed.conflicts = conflicts
  }

  // 若未解析到 days，但解析到 startDate，尝试根据文本中的"到"推断默认 1-3 天
  if (!parsed.days && parsed.startDate && !parsed.endDate) {
    const dm = text.match(/(\d+)\s*天/)
    parsed.days = dm ? Number(dm[1]) : 1
    const s = new Date(parsed.startDate)
    const e = new Date(s); e.setDate(s.getDate() + parsed.days - 1)
    parsed.endDate = formatDate(e)
  }

  return parsed
}

export default extractTravelRequest
