export interface ExpenseItem {
  id: string
  merchantName: string
  singleAmount: number
  reportAmount: number
  tax: number
  singleQuantity: number
  peopleCount: number
  approvalStatus: 'pending' | 'approved' | 'rejected' | 'overLimit'
  overLimitAmount?: number
}

export interface DayExpenses {
  date: string
  items: ExpenseItem[]
}
