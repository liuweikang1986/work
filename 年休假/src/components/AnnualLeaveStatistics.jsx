import React, { useState } from 'react'
import dayjs from 'dayjs'
import './AnnualLeaveStatistics.css'

const AnnualLeaveStatistics = () => {
  const [currentMonth, setCurrentMonth] = useState(dayjs('2026-01'))
  
  // 模拟数据
  const stats = {
    totalEmployees: 3,
    onLeaveToday: 0,
    description: '(数据统计未参考工作日标志信息的请假状态)'
  }

  // 模拟员工休假数据
  const employees = [
    {
      id: 1,
      name: '蔡萍',
      leaves: [
        { date: '2026-01-02', type: 'full' },
        { date: '2026-01-03', type: 'full' },
        { date: '2026-01-04', type: 'morning' }, // 仅上午
      ]
    },
    {
      id: 2,
      name: '肖冠华',
      leaves: [
        { date: '2026-01-05', type: 'afternoon' }, // 仅下午
        { date: '2026-01-06', type: 'full' },
        { date: '2026-01-07', type: 'full' },
        { date: '2026-01-08', type: 'morning' },
      ]
    },
    {
      id: 3,
      name: '崔洋',
      leaves: [
        { date: '2026-01-02', type: 'afternoon' },
        { date: '2026-01-03', type: 'full' },
      ]
    }
  ]

  // 生成当月日历
  const getDaysInMonth = () => {
    const daysInMonth = currentMonth.daysInMonth()
    const days = []
    
    for (let i = 1; i <= daysInMonth; i++) {
      const date = currentMonth.date(i)
      days.push({
        day: i,
        weekday: ['日', '一', '二', '三', '四', '五', '六'][date.day()],
        isWeekend: date.day() === 0 || date.day() === 6,
        fullDate: date.format('YYYY-MM-DD')
      })
    }
    
    return days
  }

  const days = getDaysInMonth()

  // 获取某员工某天的休假状态
  const getLeaveStatus = (employeeId, dateStr) => {
    const employee = employees.find(e => e.id === employeeId)
    if (!employee) return null
    
    const leave = employee.leaves.find(l => l.date === dateStr)
    return leave ? leave.type : null
  }

  // 切换月份
  const changeMonth = (offset) => {
    setCurrentMonth(currentMonth.add(offset, 'month'))
  }

  return (
    <div className="statistics-container">
      <div className="stats-header">
        <h2>年休假统计</h2>
        <button className="close-btn">关闭</button>
      </div>

      <div className="stats-sidebar">
        <div className="sidebar-menu">
          <div className="menu-item active">年假日统部</div>
          <div className="menu-item">年度单号</div>
          <div className="menu-item">办公室</div>
          <div className="menu-item">完整报拆</div>
          <div className="menu-item">完整年后部</div>
          <div className="menu-item">文体事业2部</div>
          <div className="menu-item">事布部门</div>
          <div className="menu-item">纪委监察专员办公室</div>
          <div className="menu-item">人力资源部</div>
          <div className="menu-item">战略发展部</div>
          <div className="menu-item">产业发展部</div>
          <div className="menu-item">文体事业1部</div>
          <div className="menu-item">京外运营部</div>
          <div className="menu-item">财务管理部</div>
          <div className="menu-item">总广鬻理部</div>
          <div className="menu-item">法律金融部</div>
          <div className="menu-item">审计部</div>
        </div>
      </div>

      <div className="stats-content">
        <div className="stats-info">
          <div className="month-selector">
            <span>月份</span>
            <button onClick={() => changeMonth(-1)}>◀</button>
            <input 
              type="month" 
              value={currentMonth.format('YYYY-MM')}
              onChange={(e) => setCurrentMonth(dayjs(e.target.value))}
            />
            <button onClick={() => changeMonth(1)}>▶</button>
          </div>
          
          <div className="stats-summary">
            本月({currentMonth.format('YYYY年MM月')}) 
            集团总部休假 <strong>{stats.totalEmployees}</strong> 人，
            今日({dayjs().format('YYYY-MM-DD')})休假 <strong>{stats.onLeaveToday}</strong> 人 
            <span className="note">{stats.description}</span>
          </div>
        </div>

        <div className="calendar-wrapper">
          <table className="leave-calendar">
            <thead>
              <tr>
                <th className="name-col">姓名</th>
                {days.map(d => (
                  <th 
                    key={d.day} 
                    className={`day-col ${d.isWeekend ? 'weekend' : ''}`}
                  >
                    <div className="day-number">{d.day}</div>
                    <div className="day-weekday">{d.weekday}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {employees.map(employee => (
                <tr key={employee.id}>
                  <td className="name-cell">{employee.name}</td>
                  {days.map(d => {
                    const leaveType = getLeaveStatus(employee.id, d.fullDate)
                    return (
                      <td 
                        key={d.day} 
                        className={`leave-cell ${d.isWeekend ? 'weekend' : ''}`}
                      >
                        {leaveType === 'full' && (
                          <div className="leave-full" title={`${employee.name} ${d.fullDate} 全天休假`}>
                            {/* 全天休假 - 整个单元格填充 */}
                          </div>
                        )}
                        {leaveType === 'morning' && (
                          <div className="leave-half-container" title={`${employee.name} ${d.fullDate} 上午休假`}>
                            <div className="leave-morning">
                              <span className="half-label">上午</span>
                            </div>
                          </div>
                        )}
                        {leaveType === 'afternoon' && (
                          <div className="leave-half-container" title={`${employee.name} ${d.fullDate} 下午休假`}>
                            <div className="leave-afternoon">
                              <span className="half-label">下午</span>
                            </div>
                          </div>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="legend">
          <div className="legend-title">图例说明：</div>
          <div className="legend-items">
            <div className="legend-item">
              <div className="legend-box full"></div>
              <span>全天休假</span>
            </div>
            <div className="legend-item">
              <div className="legend-box half-container">
                <div className="legend-half morning"></div>
              </div>
              <span>上午休假</span>
            </div>
            <div className="legend-item">
              <div className="legend-box half-container">
                <div className="legend-half afternoon"></div>
              </div>
              <span>下午休假</span>
            </div>
            <div className="legend-item">
              <div className="legend-box weekend"></div>
              <span>周末</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnnualLeaveStatistics
