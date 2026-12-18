import React, { useState } from 'react'
import { DayExpenses } from '../types'
import ExpenseTable from './ExpenseTable'

const ExpenseDetail: React.FC = () => {
  const [expenses] = useState<DayExpenses[]>([
    {
      date: '2025-11-01',
      items: [
        {
          id: '1',
          merchantName: '上海本弥宾馆',
          singleAmount: 280.00,
          reportAmount: 280.00,
          tax: 15.80,
          singleQuantity: 1,
          peopleCount: 2,
          approvalStatus: 'approved'
        },
        {
          id: '2',
          merchantName: '上海外滩餐厅',
          singleAmount: 380.00,
          reportAmount: 140.00,
          tax: 21.50,
          singleQuantity: 1,
          peopleCount: 3,
          approvalStatus: 'overLimit',
          overLimitAmount: 280.00
        }
      ]
    },
    {
      date: '2025-11-02',
      items: [
        {
          id: '3',
          merchantName: '上海国际会议中心餐厅',
          singleAmount: 320.00,
          reportAmount: 320.00,
          tax: 18.10,
          singleQuantity: 1,
          peopleCount: 2,
          approvalStatus: 'overLimit',
          overLimitAmount: 40.00
        }
      ]
    },
    {
      date: '2025-11-03',
      items: [
        {
          id: '4',
          merchantName: '杭州怀外楼',
          singleAmount: 420.00,
          reportAmount: 420.00,
          tax: 23.70,
          singleQuantity: 1,
          peopleCount: 3,
          approvalStatus: 'approved'
        }
      ]
    },
    {
      date: '2025-11-04',
      items: [
        {
          id: '5',
          merchantName: '上海虹桥机场餐厅',
          singleAmount: 232.51,
          reportAmount: 232.51,
          tax: 13.10,
          singleQuantity: 1,
          peopleCount: 1,
          approvalStatus: 'overLimit',
          overLimitAmount: 92.51
        }
      ]
    }
  ])

  const handleQueryRequest = () => {
    console.log('查看查询要求')
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border-l-4 border-sky-500">
      {/* 头部 */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-sky-500 rounded">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </div>
            <h1 className="text-xl font-semibold text-gray-800">费用明细</h1>
          </div>
        </div>
      </div>

      {/* 饮食费用明细 */}
      <div className="px-6 py-6">
        <div className="bg-sky-50 rounded-lg p-6 border-l-4 border-sky-500">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <h2 className="text-lg font-semibold text-gray-800">饮食费用明细</h2>
            </div>
            <button
              onClick={handleQueryRequest}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-800 text-white rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>查看要求</span>
            </button>
          </div>

          {/* 费用表格 */}
          <div className="space-y-8">
            {expenses.map((dayExpense) => (
              <ExpenseTable key={dayExpense.date} dayExpense={dayExpense} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ExpenseDetail
