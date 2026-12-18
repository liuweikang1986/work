import React, { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import './ActualLeaveDaysChange.css'

const ActualLeaveDaysChange = () => {
  const [formData, setFormData] = useState({
    title: '实休天数变更申请 - 颁证培等休假申请单(内办)20260106',
    applicant: '张萍',
    applicantDept: '交通事业2部',
    leaveType: '国内',
    originalStartDate: '2026-01-06',
    originalEndDate: '2026-01-09',
    originalDays: 3.5,
    reason: '项目突然进度发生改需推迟或取消',
    drafterName: '张萍',
    drafterDept: '交通事业2部',
    draftTime: '2026-01-08 13:40'
  })

  // 生成日期范围(每个日期包含上午和下午)
  const [leaveDates, setLeaveDates] = useState([])
  const [selectedPeriods, setSelectedPeriods] = useState({})

  useEffect(() => {
    // 根据起止日期生成日期列表
    const dates = []
    const start = dayjs(formData.originalStartDate)
    const end = dayjs(formData.originalEndDate)
    
    let current = start
    while (current.isBefore(end) || current.isSame(end, 'day')) {
      dates.push({
        date: current.format('YYYY-MM-DD'),
        displayDate: current.format('YYYY-MM-DD'),
        dayOfWeek: ['日', '一', '二', '三', '四', '五', '六'][current.day()]
      })
      current = current.add(1, 'day')
    }
    
    setLeaveDates(dates)

    // 默认选择: 从1-6上午到1-9上午
    const defaultSelection = {}
    dates.forEach((d, index) => {
      if (index === 0) {
        // 第一天(1-6): 仅上午
        defaultSelection[`${d.date}-morning`] = true
        defaultSelection[`${d.date}-afternoon`] = false
      } else if (index === dates.length - 1) {
        // 最后一天(1-9): 仅上午,下午禁用
        defaultSelection[`${d.date}-morning`] = true
        defaultSelection[`${d.date}-afternoon`] = false
      } else {
        // 中间的天(1-7, 1-8): 全天
        defaultSelection[`${d.date}-morning`] = true
        defaultSelection[`${d.date}-afternoon`] = true
      }
    })
    setSelectedPeriods(defaultSelection)
  }, [formData.originalStartDate, formData.originalEndDate])

  // 检查某个时间段是否禁用(1月9日下午禁用)
  const isPeriodDisabled = (date, period) => {
    return date === '2026-01-09' && period === 'afternoon'
  }

  // 计算实休天数
  const calculateActualDays = () => {
    let count = 0
    Object.values(selectedPeriods).forEach(checked => {
      if (checked) count += 0.5
    })
    return count
  }

  // 切换单个时间段
  const togglePeriod = (dateKey) => {
    setSelectedPeriods(prev => ({
      ...prev,
      [dateKey]: !prev[dateKey]
    }))
  }

  // 全选/取消全选某一天
  const toggleDate = (date) => {
    const morningKey = `${date}-morning`
    const afternoonKey = `${date}-afternoon`
    const bothSelected = selectedPeriods[morningKey] && selectedPeriods[afternoonKey]
    
    setSelectedPeriods(prev => ({
      ...prev,
      [morningKey]: !bothSelected,
      [afternoonKey]: !bothSelected
    }))
  }

  // 检查某天是否全选
  const isDateFullySelected = (date) => {
    return selectedPeriods[`${date}-morning`] && selectedPeriods[`${date}-afternoon`]
  }

  // 检查某天是否部分选择
  const isDatePartiallySelected = (date) => {
    const morning = selectedPeriods[`${date}-morning`]
    const afternoon = selectedPeriods[`${date}-afternoon`]
    return (morning || afternoon) && !(morning && afternoon)
  }

  const actualDays = calculateActualDays()

  const handleSubmit = (action) => {
    if (actualDays === 0) {
      alert('请至少选择一个休假时间段')
      return
    }

    console.log('提交类型:', action)
    console.log('实际休假天数:', actualDays)
    console.log('选择的时间段:', selectedPeriods)
    
    alert(`${action === 'save' ? '保存' : '提交'}成功！\n实际休假 ${actualDays} 天`)
  }

  return (
    <div className="actual-leave-container">
      <div className="form-header">
        <h2>实休天数变更申请</h2>
        <button className="close-btn">关闭</button>
      </div>

      <div className="form-tabs">
        <div className="tab active">基本信息</div>
        <div className="tab">流程图</div>
      </div>

      <div className="form-content">
        <div className="form-group">
          <label>标题</label>
          <input
            type="text"
            value={formData.title}
            className="input-full input-readonly"
            readOnly
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label><span className="required">*</span> 申请人</label>
            <input
              type="text"
              value={formData.applicant}
              className="input-readonly"
              readOnly
            />
          </div>
          <div className="form-group">
            <label><span className="required">*</span> 所属部门</label>
            <input
              type="text"
              value={formData.applicantDept}
              className="input-readonly"
              readOnly
            />
          </div>
        </div>

        <div className="form-group">
          <label>可休假天数</label>
          <input
            type="text"
            value={formData.originalDays}
            className="input-readonly"
            readOnly
          />
        </div>

        <div className="form-group">
          <label><span className="required">*</span> 目的地类型</label>
          <div className="radio-group">
            <label className="radio-label">
              <input type="radio" checked={formData.leaveType === '国内'} readOnly />
              国内
            </label>
            <label className="radio-label">
              <input type="radio" checked={formData.leaveType === '国外'} readOnly />
              国外
            </label>
            <label className="radio-label">
              <input type="radio" checked={formData.leaveType === '境外'} readOnly />
              境外
            </label>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label><span className="required">*</span> 原休假开始时间</label>
            <input
              type="date"
              value={formData.originalStartDate}
              className="input-readonly"
              readOnly
            />
          </div>
          <div className="form-group">
            <label><span className="required">*</span> 原休假结束时间</label>
            <input
              type="date"
              value={formData.originalEndDate}
              className="input-readonly"
              readOnly
            />
          </div>
        </div>

        <div className="form-group">
          <label><span className="required">*</span> 原休假天数</label>
          <input
            type="text"
            value={formData.originalDays}
            className="input-readonly"
            readOnly
          />
        </div>

        <div className="form-group">
          <label><span className="required">*</span> 事由</label>
          <textarea
            value={formData.reason}
            rows={3}
            className="input-readonly"
            readOnly
          />
        </div>

        {/* 核心功能区：实际休假日期选择 */}
        <div className="actual-dates-section">
          <label className="section-label">
            <span className="required">*</span> 实际年休假日期
            <span className="tip">（请勾选实际休假的时间段）</span>
          </label>
          
          <div className="dates-grid">
            {leaveDates.map((dateInfo) => {
              const { date, displayDate, dayOfWeek } = dateInfo
              const morningKey = `${date}-morning`
              const afternoonKey = `${date}-afternoon`
              const isFullySelected = isDateFullySelected(date)
              const isPartiallySelected = isDatePartiallySelected(date)

              return (
                <div key={date} className="date-card">
                  <div className="date-header">
                    <div className="date-info">
                      <span className="date-text">{displayDate}</span>
                      <span className="day-of-week">星期{dayOfWeek}</span>
                    </div>
                    <label className="checkbox-wrapper full-day-checkbox">
                      <input
                        type="checkbox"
                        checked={isFullySelected}
                        onChange={() => toggleDate(date)}
                        className={isPartiallySelected ? 'indeterminate' : ''}
                      />
                      <span className="checkbox-label">全天</span>
                    </label>
                  </div>
                  
                  <div className="periods-group">
                    <label className="period-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedPeriods[morningKey] || false}
                        onChange={() => togglePeriod(morningKey)}
                        disabled={isPeriodDisabled(date, 'morning')}
                      />
                      <span className="period-label">
                        上午
                      </span>
                    </label>
                    
                    <label className={`period-checkbox ${isPeriodDisabled(date, 'afternoon') ? 'disabled' : ''}`}>
                      <input
                        type="checkbox"
                        checked={selectedPeriods[afternoonKey] || false}
                        onChange={() => togglePeriod(afternoonKey)}
                        disabled={isPeriodDisabled(date, 'afternoon')}
                      />
                      <span className="period-label">
                        下午
                      </span>
                    </label>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="form-group">
          <label><span className="required">*</span> 实际年休假天数</label>
          <div className="actual-days-display">
            <span className="days-number">{actualDays}</span>
            <span className="days-unit">天</span>
            {actualDays < formData.originalDays && (
              <span className="return-info">
                （将退回 {formData.originalDays - actualDays} 天至年休假余额）
              </span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label>备注</label>
          <textarea
            placeholder="如有其他说明，请在此填写"
            rows={3}
          />
        </div>

        <div className="draft-section collapsed">
          <div className="draft-header">
            <span>起草信息</span>
            <span className="arrow down">﹀</span>
          </div>
        </div>

        <div className="attachment-section">
          <div className="attachment-header">
            <span>附件</span>
            <button className="upload-btn">+ 上传附件</button>
          </div>
          <div className="attachment-notice">需用附件*</div>
        </div>

        <div className="form-actions">
          <button className="btn-save" onClick={() => handleSubmit('save')}>
            保存
          </button>
          <button className="btn-submit" onClick={() => handleSubmit('submit')}>
            提交
          </button>
        </div>
      </div>
    </div>
  )
}

export default ActualLeaveDaysChange
