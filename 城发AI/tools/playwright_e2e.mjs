import fs from 'fs'
import { chromium } from 'playwright'

async function run() {
  const outDir = 'tools/screenshots'
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

  // ensure sample file exists
  const samplePath = 'tools/sample-attachment.txt'
  fs.writeFileSync(samplePath, '这是一个测试附件')

  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = await context.newPage()

  const base = 'http://localhost:5173/'
  console.log('Opening', base)
  await page.goto(base, { waitUntil: 'networkidle' })

  // wait for app title
  await page.waitForSelector('text=智能请假申请', { timeout: 10000 })

  // send leave message that requires attachment
  const leaveInput = '下周一请病假2天，发烧'
  await page.fill('input[placeholder^="用自然语言描述"]', leaveInput)
  await page.click('button:has-text("发送")')

  // wait for parsed card
  await page.waitForSelector('text=请假信息确认', { timeout: 8000 })
  await page.screenshot({ path: outDir + '/leave_parsed.png', fullPage: true })

  // upload file via hidden input
  const fileInput = await page.waitForSelector('input[type="file"]', { timeout: 5000 })
  await fileInput.setInputFiles(samplePath)

  // wait for filename to appear
  await page.waitForSelector(`text=${samplePath.split('/').pop()}`, { timeout: 5000 })
  await page.screenshot({ path: outDir + '/leave_with_attachment.png', fullPage: true })

  // open confirmation modal
  await page.click('button:has-text("确认提交")')
  // wait for modal confirm button and click
  await page.waitForSelector('div[role="dialog"] button:has-text("确认提交"), button:has-text("确认提交")', { timeout: 5000 })
  await page.click('div[role="dialog"] button:has-text("确认提交"), button:has-text("确认提交")')

  await page.waitForTimeout(500)
  await page.screenshot({ path: outDir + '/leave_confirmed.png', fullPage: true })

  console.log('Screenshots saved to', outDir)
  await browser.close()
}

run().catch(err => { console.error(err); process.exit(1) })
