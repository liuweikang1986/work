import React, { useState } from 'react'
import AnnualLeaveForm from './components/AnnualLeaveForm'
import ActualLeaveDaysChange from './components/ActualLeaveDaysChange'
import AnnualLeaveStatistics from './components/AnnualLeaveStatistics'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('apply') // 'apply', 'change', or 'statistics'

  return (
    <div className="app">
      {currentPage !== 'statistics' && (
        <div className="page-switcher">
          <button 
            className={currentPage === 'apply' ? 'active' : ''}
            onClick={() => setCurrentPage('apply')}
          >
            年休假申请
          </button>
          <button 
            className={currentPage === 'change' ? 'active' : ''}
            onClick={() => setCurrentPage('change')}
          >
            实休天数变更
          </button>
          <button 
            className={currentPage === 'statistics' ? 'active' : ''}
            onClick={() => setCurrentPage('statistics')}
          >
            年休假统计
          </button>
        </div>
      )}
      
      {currentPage === 'apply' && <AnnualLeaveForm />}
      {currentPage === 'change' && <ActualLeaveDaysChange />}
      {currentPage === 'statistics' && <AnnualLeaveStatistics />}
    </div>
  )
}

export default App
