import fs from 'fs'
import { chromium } from 'playwright'

async function run() {
  const outDir = 'tools/screenshots'
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = await context.newPage()

  await page.goto('http://127.0.0.1:4174/', { waitUntil: 'networkidle' })
  await page.waitForSelector('text=AI助手')

  // Meeting flow
  const meetingInput = '明天下午3点在301会议室开项目评审会'
  await page.fill('input[placeholder^="请在此输入"]', meetingInput)
  await page.click('button:has-text("发送")')
  await page.waitForSelector('text=会议预约确认', { timeout: 5000 })
  const meetingCard = page.locator('div:has(h4:has-text("会议预约确认"))').last()
  // change location
  await meetingCard.locator('input').nth(1).fill('302会议室')
  await meetingCard.locator('button:has-text("确认预约")').click()
  await page.waitForTimeout(500)
  await page.screenshot({ path: outDir + '/meeting_confirm.png', fullPage: true })

  // Leave flow
  const leaveInput = '明天请假1天事假，因为家里有事'
  await page.fill('input[placeholder^="请在此输入"]', leaveInput)
  await page.click('button:has-text("发送")')
  await page.waitForSelector('text=请假信息确认', { timeout: 5000 })
  const leaveCard = page.locator('div:has(h4:has-text("请假信息确认"))').last()
  await leaveCard.locator('input[type="number"]').fill('2')
  await leaveCard.locator('button:has-text("确认提交")').click()
  await page.waitForTimeout(500)
  await page.screenshot({ path: outDir + '/leave_confirm.png', fullPage: true })

  console.log('Screenshots saved to', outDir)
  await browser.close()
}

run().catch(err => { console.error(err); process.exit(1) })
