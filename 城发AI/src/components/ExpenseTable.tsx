import React, { useState } from 'react'
import { DayExpenses, ExpenseItem } from '../types'
import ImageModal from './ImageModal'

interface ExpenseTableProps {
  dayExpense: DayExpenses
}

const ExpenseTable: React.FC<ExpenseTableProps> = ({ dayExpense }) => {
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTitle, setModalTitle] = useState('')
  const [modalImage, setModalImage] = useState('')

  // 数字转中文
  const numberToChinese = (num: number): string => {
    const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖']
    const units = ['', '拾', '佰', '仟']
    const bigUnits = ['', '万', '亿']
    
    if (num === 0) return '零'
    
    let intPart = Math.floor(num)
    let result = ''
    let unitIndex = 0
    let needZero = false
    
    while (intPart > 0) {
      const section = intPart % 10000
      if (section > 0) {
        let sectionStr = ''
        let sectionNum = section
        let pos = 0
        
        while (sectionNum > 0) {
          const digit = sectionNum % 10
          if (digit === 0) {
            if (needZero && sectionStr !== '') {
              sectionStr = '零' + sectionStr
            }
            needZero = false
          } else {
            sectionStr = digits[digit] + units[pos] + sectionStr
            needZero = true
          }
          sectionNum = Math.floor(sectionNum / 10)
          pos++
        }
        
        result = sectionStr + bigUnits[unitIndex] + result
      }
      intPart = Math.floor(intPart / 10000)
      unitIndex++
    }
    
    return result || '零'
  }

  const getStatusBadge = (item: ExpenseItem) => {
    switch (item.approvalStatus) {
      case 'approved':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-sky-100 text-sky-700">
            审核通过
          </span>
        )
      case 'overLimit':
        return (
          <div className="flex flex-col space-y-1">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-700">
              轻微问题
            </span>
            {item.overLimitAmount && (
              <span className="text-sm text-red-600">
                (超标¥{item.overLimitAmount.toFixed(2)})
              </span>
            )}
          </div>
        )
      case 'pending':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
            待审核
          </span>
        )
      case 'rejected':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700">
            审核拒绝
          </span>
        )
      default:
        return null
    }
  }

  // 生成示例发票图片（SVG）
  const generateReceiptImage = (itemId: string, merchantName: string, amount: number) => {
    const svg = `
      <svg width="600" height="800" xmlns="http://www.w3.org/2000/svg">
        <rect width="600" height="800" fill="#ffffff"/>
        <rect x="20" y="20" width="560" height="760" fill="none" stroke="#333" stroke-width="2"/>
        
        <!-- 发票标题 -->
        <text x="300" y="80" font-size="32" font-weight="bold" text-anchor="middle" fill="#d32f2f">增值税电子普通发票</text>
        
        <!-- 发票号码 -->
        <text x="50" y="130" font-size="14" fill="#666">发票号码: ${String(itemId).padStart(8, '0')}</text>
        <text x="350" y="130" font-size="14" fill="#666">开票日期: 2025-11-01</text>
        
        <!-- 购买方信息 -->
        <text x="50" y="180" font-size="16" font-weight="bold" fill="#333">购买方</text>
        <line x1="50" y1="190" x2="550" y2="190" stroke="#ccc" stroke-width="1"/>
        <text x="50" y="220" font-size="14" fill="#666">名称: 城发公司</text>
        <text x="50" y="250" font-size="14" fill="#666">纳税人识别号: 91110000XXXXXXXX</text>
        
        <!-- 销售方信息 -->
        <text x="50" y="300" font-size="16" font-weight="bold" fill="#333">销售方</text>
        <line x1="50" y1="310" x2="550" y2="310" stroke="#ccc" stroke-width="1"/>
        <text x="50" y="340" font-size="14" fill="#666">名称: ${merchantName}</text>
        <text x="50" y="370" font-size="14" fill="#666">纳税人识别号: 91310000XXXXXXXX</text>
        
        <!-- 商品信息 -->
        <text x="50" y="420" font-size="16" font-weight="bold" fill="#333">商品或服务信息</text>
        <line x1="50" y1="430" x2="550" y2="430" stroke="#ccc" stroke-width="1"/>
        
        <rect x="50" y="440" width="500" height="40" fill="#f5f5f5"/>
        <text x="70" y="465" font-size="13" font-weight="bold" fill="#333">项目名称</text>
        <text x="300" y="465" font-size="13" font-weight="bold" fill="#333">金额</text>
        <text x="450" y="465" font-size="13" font-weight="bold" fill="#333">税额</text>
        
        <line x1="50" y1="480" x2="550" y2="480" stroke="#ccc" stroke-width="1"/>
        
        <text x="70" y="510" font-size="14" fill="#666">餐饮服务*住宿服务</text>
        <text x="300" y="510" font-size="14" fill="#666">¥${(amount / 1.06).toFixed(2)}</text>
        <text x="450" y="510" font-size="14" fill="#666">¥${(amount - amount / 1.06).toFixed(2)}</text>
        
        <!-- 合计 -->
        <line x1="50" y1="530" x2="550" y2="530" stroke="#333" stroke-width="2"/>
        <text x="250" y="560" font-size="16" font-weight="bold" fill="#333">价税合计（大写）: 人民币${numberToChinese(amount)}元整</text>
        <text x="250" y="590" font-size="18" font-weight="bold" fill="#d32f2f">¥${amount.toFixed(2)}</text>
        
        <!-- 备注 -->
        <text x="50" y="640" font-size="14" fill="#666">备注: 电子发票</text>
        
        <!-- 底部 -->
        <text x="50" y="720" font-size="12" fill="#999">收款人: 张三</text>
        <text x="250" y="720" font-size="12" fill="#999">复核: 李四</text>
        <text x="450" y="720" font-size="12" fill="#999">开票人: 王五</text>
        
        <!-- 二维码占位 -->
        <rect x="480" y="630" width="80" height="80" fill="#e0e0e0"/>
        <text x="520" y="675" font-size="10" text-anchor="middle" fill="#666">二维码</text>
      </svg>
    `
    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`
  }

  // 生成示例水单图片（SVG）
  const generatePhotoImage = (itemId: string, merchantName: string, amount: number) => {
    const svg = `
      <svg width="600" height="400" xmlns="http://www.w3.org/2000/svg">
        <rect width="600" height="400" fill="#f9fafb"/>
        
        <!-- 水单边框 -->
        <rect x="30" y="30" width="540" height="340" fill="white" stroke="#d1d5db" stroke-width="2" rx="8"/>
        
        <!-- 商户Logo占位 -->
        <circle cx="100" cy="90" r="40" fill="#60a5fa"/>
        <text x="100" y="100" font-size="24" font-weight="bold" text-anchor="middle" fill="white">商</text>
        
        <!-- 商户信息 -->
        <text x="160" y="80" font-size="20" font-weight="bold" fill="#1f2937">${merchantName}</text>
        <text x="160" y="105" font-size="14" fill="#6b7280">订单号: ${String(itemId).padStart(12, '0')}</text>
        
        <!-- 分割线 -->
        <line x1="60" y1="140" x2="540" y2="140" stroke="#e5e7eb" stroke-width="1"/>
        
        <!-- 消费明细 -->
        <text x="60" y="175" font-size="16" font-weight="bold" fill="#374151">消费明细</text>
        
        <text x="60" y="210" font-size="14" fill="#6b7280">消费日期:</text>
        <text x="200" y="210" font-size="14" fill="#1f2937">2025-11-01 18:30</text>
        
        <text x="60" y="240" font-size="14" fill="#6b7280">消费项目:</text>
        <text x="200" y="240" font-size="14" fill="#1f2937">餐饮服务</text>
        
        <text x="60" y="270" font-size="14" fill="#6b7280">支付方式:</text>
        <text x="200" y="270" font-size="14" fill="#1f2937">公司卡支付</text>
        
        <!-- 分割线 -->
        <line x1="60" y1="290" x2="540" y2="290" stroke="#e5e7eb" stroke-width="1"/>
        
        <!-- 金额 -->
        <text x="60" y="325" font-size="18" font-weight="bold" fill="#374151">消费金额</text>
        <text x="440" y="325" font-size="24" font-weight="bold" fill="#0ea5e9" text-anchor="end">¥${amount.toFixed(2)}</text>
        
        <!-- 底部标记 -->
        <rect x="480" y="30" width="60" height="30" fill="#10b981" rx="4"/>
        <text x="510" y="50" font-size="12" font-weight="bold" text-anchor="middle" fill="white">已支付</text>
      </svg>
    `
    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`
  }

  const handleViewReceipt = (item: ExpenseItem) => {
    console.log('点击查看发票', item)
    setModalTitle(`发票详情 - ${item.merchantName}`)
    setModalImage(generateReceiptImage(item.id, item.merchantName, item.singleAmount))
    setModalOpen(true)
    console.log('弹窗应该打开了', { modalOpen: true, modalTitle: `发票详情 - ${item.merchantName}` })
  }

  const handleViewPhoto = (item: ExpenseItem) => {
    console.log('点击查看水单', item)
    setModalTitle(`水单详情 - ${item.merchantName}`)
    setModalImage(generatePhotoImage(item.id, item.merchantName, item.singleAmount))
    setModalOpen(true)
    console.log('弹窗应该打开了', { modalOpen: true, modalTitle: `水单详情 - ${item.merchantName}` })
  }

  const handleManualReview = (itemId: string) => {
    console.log('人工审批:', itemId)
  }

  return (
    <div className="space-y-4">
      <div className="text-sm font-medium text-gray-600">{dayExpense.date}</div>
      
      <div className="bg-white rounded-lg overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  商户名称
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  单据金额
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  报销金额
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  税额
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  单据数量
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  人数
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  审批状态
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dayExpense.items.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {item.merchantName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-sky-600">
                    ¥{item.singleAmount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-sky-600">
                    ¥{item.reportAmount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    ¥{item.tax.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {item.singleQuantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                    {item.peopleCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {getStatusBadge(item)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewReceipt(item)}
                        className="inline-flex items-center px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium rounded transition-colors"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        查看发票
                      </button>
                      <button
                        onClick={() => handleViewPhoto(item)}
                        className="inline-flex items-center px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium rounded transition-colors"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        查看水单
                      </button>
                      <button
                        onClick={() => handleManualReview(item.id)}
                        className="inline-flex items-center px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded transition-colors"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        人工审批
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 图片预览弹窗 */}
      <ImageModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
        imageUrl={modalImage}
      />
    </div>
  )
}

export default ExpenseTable
