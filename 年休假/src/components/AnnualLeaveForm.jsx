import React, { useState } from 'react'
import dayjs from 'dayjs'
import './AnnualLeaveForm.css'

const AnnualLeaveForm = () => {
  const [formData, setFormData] = useState({
    title: '颁证培等年休假申请单(内办)20260108',
    applicant: '',
    applicantDept: '运维组',
    remainingDays: '2026年剩余15天',
    leaveType: '国内',
    startDate: '',
    startPeriod: 'full', // full: 全天, morning: 上午, afternoon: 下午
    endDate: '',
    endPeriod: 'full',
    leaveDays: '',
    reason: '',
    drafterName: '',
    drafterDept: '运维组',
    draftTime: dayjs().format('YYYY-MM-DD HH:mm')
  })

  const [showDraftInfo, setShowDraftInfo] = useState(false)

  // 计算请假天数
  const calculateLeaveDays = (startDate, startPeriod, endDate, endPeriod) => {
    if (!startDate || !endDate) return ''

    const start = dayjs(startDate)
    const end = dayjs(endDate)
    
    if (end.isBefore(start)) return ''

    let days = end.diff(start, 'day') + 1

    // 根据起始和结束的时间段调整天数
    if (startPeriod === 'afternoon') {
      days -= 0.5
    }
    if (endPeriod === 'morning') {
      days -= 0.5
    }

    return days > 0 ? days : ''
  }

  const handleInputChange = (field, value) => {
    const newFormData = { ...formData, [field]: value }

    // 自动计算请假天数
    if (['startDate', 'startPeriod', 'endDate', 'endPeriod'].includes(field)) {
      const days = calculateLeaveDays(
        newFormData.startDate,
        newFormData.startPeriod,
        newFormData.endDate,
        newFormData.endPeriod
      )
      newFormData.leaveDays = days
    }

    setFormData(newFormData)
  }

  const handleSubmit = (action) => {
    console.log('提交类型:', action)
    console.log('表单数据:', formData)
    
    // 验证必填项
    if (!formData.applicant) {
      alert('请填写申请人')
      return
    }
    if (!formData.startDate || !formData.endDate) {
      alert('请选择年休假起止时间')
      return
    }
    if (!formData.leaveDays) {
      alert('请假天数无效')
      return
    }
    if (!formData.reason) {
      alert('请填写事由')
      return
    }

    alert(`${action === 'save' ? '保存' : '提交'}成功！`)
  }

  const getPeriodText = (period) => {
    switch(period) {
      case 'morning': return '上午'
      case 'afternoon': return '下午'
      default: return '全天'
    }
  }

  return (
    <div className="leave-form-container">
      <div className="form-header">
        <h2>年休假申请</h2>
        <button className="close-btn">关闭</button>
      </div>

      <div className="form-tabs">
        <div className="tab active">基本信息</div>
        <div className="tab">流程图</div>
      </div>

      <div className="form-content">
        <div className="info-section">
          <p className="info-text">
            <span className="warning-icon">!</span> 
            仅支持部门"正式"身份申请者提
          </p>
          <p className="info-text">
            线上年休假最多可以请假期假自由：且请假不允许不工作日，
            若剩余<span className="link">天数扣款详情</span>请点击下载资规准误：
          </p>
        </div>

        <div className="form-group">
          <label>标题</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            className="input-full"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label><span className="required">*</span> 申请人</label>
            <input
              type="text"
              placeholder="请填写号"
              value={formData.applicant}
              onChange={(e) => handleInputChange('applicant', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label><span className="required">*</span> 所属部门</label>
            <input
              type="text"
              placeholder="运维组"
              value={formData.applicantDept}
              onChange={(e) => handleInputChange('applicantDept', e.target.value)}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>可休假天数</label>
            <input
              type="text"
              value={formData.remainingDays}
              onChange={(e) => handleInputChange('remainingDays', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label><span className="required">*</span> 目的地类型</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  value="国内"
                  checked={formData.leaveType === '国内'}
                  onChange={(e) => handleInputChange('leaveType', e.target.value)}
                />
                国内
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  value="国外"
                  checked={formData.leaveType === '国外'}
                  onChange={(e) => handleInputChange('leaveType', e.target.value)}
                />
                国外
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  value="境外"
                  checked={formData.leaveType === '境外'}
                  onChange={(e) => handleInputChange('leaveType', e.target.value)}
                />
                境外
              </label>
            </div>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group date-period-group">
            <label><span className="required">*</span> 年休假起始时间</label>
            <div className="date-period-wrapper">
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => handleInputChange('startDate', e.target.value)}
                className="date-input"
              />
              <select
                value={formData.startPeriod}
                onChange={(e) => handleInputChange('startPeriod', e.target.value)}
                className="period-select"
              >
                <option value="full">全天</option>
                <option value="morning">上午</option>
                <option value="afternoon">下午</option>
              </select>
            </div>
          </div>
          <div className="form-group date-period-group">
            <label><span className="required">*</span> 年休假结束时间</label>
            <div className="date-period-wrapper">
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => handleInputChange('endDate', e.target.value)}
                className="date-input"
              />
              <select
                value={formData.endPeriod}
                onChange={(e) => handleInputChange('endPeriod', e.target.value)}
                className="period-select"
              >
                <option value="morning">上午</option>
                <option value="afternoon">下午</option>
                <option value="full">全天</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label><span className="required">*</span> 年休假天数</label>
          <input
            type="text"
            placeholder="请假天数不可超过3个工作日,且不可跨越年假休假开始日期已完工资日期"
            value={formData.leaveDays}
            readOnly
            className="input-readonly"
          />
        </div>

        <div className="form-group">
          <label><span className="required">*</span> 事由</label>
          <textarea
            value={formData.reason}
            onChange={(e) => handleInputChange('reason', e.target.value)}
            placeholder=""
            maxLength={1000}
            rows={4}
          />
          <div className="char-count">{formData.reason.length}/1000</div>
        </div>

        <div className="draft-section">
          <div 
            className="draft-header"
            onClick={() => setShowDraftInfo(!showDraftInfo)}
          >
            <span>起草信息</span>
            <span className={`arrow ${showDraftInfo ? 'up' : 'down'}`}>
              {showDraftInfo ? '︿' : '﹀'}
            </span>
          </div>
          
          {showDraftInfo && (
            <div className="draft-content">
              <div className="form-row">
                <div className="form-group">
                  <label>起草人</label>
                  <input
                    type="text"
                    placeholder="请填写号"
                    value={formData.drafterName}
                    onChange={(e) => handleInputChange('drafterName', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>起草部门</label>
                  <input
                    type="text"
                    placeholder="运维组"
                    value={formData.drafterDept}
                    onChange={(e) => handleInputChange('drafterDept', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>起草时间</label>
                <input
                  type="text"
                  value={formData.draftTime}
                  readOnly
                  className="input-readonly"
                />
              </div>
            </div>
          )}
        </div>

        <div className="attachment-section">
          <div className="attachment-header">
            <span>附件</span>
            <button className="upload-btn">+ 上传附件</button>
          </div>
          <div className="attachment-notice">
            需用附件*
          </div>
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

export default AnnualLeaveForm
