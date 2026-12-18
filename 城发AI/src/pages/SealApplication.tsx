import React, { useState } from 'react';
import { Bot, FileText, Upload, X, AlertCircle, User } from 'lucide-react';

interface SealApplicationData {
  applicant: string;
  applicationDate: string;
  handlingCenter: string;
  handlingUnit: string;
  contactPhone: string;
  sealNumber: string;
  applicationType: string;
  applicationPurpose: string;
  useReason: string;
}

interface Attachment {
  id: string;
  name: string;
  uploadDate: string;
}

const SealApplication: React.FC = () => {
  const [data, setData] = useState<SealApplicationData>({
    applicant: '',
    applicationDate: '2026-01-22',
    handlingCenter: '总部IT支持',
    handlingUnit: '首创城发',
    contactPhone: '13623138625',
    sealNumber: '',
    applicationType: '',
    applicationPurpose: '公章',
    useReason: ''
  });

  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [attachError, setAttachError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  const handleInputChange = (field: keyof SealApplicationData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newAttachments = Array.from(files).map(file => ({
        id: Date.now().toString() + Math.random(),
        name: file.name,
        uploadDate: new Date().toISOString().split('T')[0]
      }));
      setAttachments(prev => [...prev, ...newAttachments]);
      setAttachError(null);
    }
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(prev => prev.filter(att => att.id !== id));
  };

  const handleUploadClick = () => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.multiple = true;
    fileInput.accept = 'image/*,.pdf';
    fileInput.onchange = (e) => handleFileSelect(e as any);
    fileInput.click();
  };

  const handleConfirm = () => {
    setIsSubmitting(true);
    // 模拟提交
    setTimeout(() => {
      setIsSubmitting(false);
      alert('用印申请已提交！');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* 导航栏 */}
      <nav className="bg-white shadow-sm border-b border-gray-200 mb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">企业用印申请</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowAIAssistant(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Bot size={20} />
                <span>AI助手</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 悬浮AI助手按钮 */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setShowAIAssistant(true)}
          className="w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all flex items-center justify-center"
        >
          <Bot size={24} />
        </button>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {/* 经办人信息 */}
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">基本信息</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">经办人</label>
                <input
                  type="text"
                  value={data.applicant}
                  onChange={(e) => handleInputChange('applicant', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">申请日期</label>
                <input
                  type="date"
                  value={data.applicationDate}
                  onChange={(e) => handleInputChange('applicationDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">经办中心</label>
                <input
                  type="text"
                  value={data.handlingCenter}
                  onChange={(e) => handleInputChange('handlingCenter', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">经办单位</label>
                <input
                  type="text"
                  value={data.handlingUnit}
                  onChange={(e) => handleInputChange('handlingUnit', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
                <input
                  type="tel"
                  value={data.contactPhone}
                  onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">章号</label>
                <input
                  type="text"
                  value={data.sealNumber}
                  onChange={(e) => handleInputChange('sealNumber', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* 申请内容 */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">申请内容</h2>
              <button className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">申请印章 *</label>
                <select
                  value={data.applicationPurpose}
                  onChange={(e) => handleInputChange('applicationPurpose', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">请选择</option>
                  <option value="公章">公章</option>
                  <option value="合同章">合同章</option>
                  <option value="财务章">财务章</option>
                  <option value="法人章">法人章</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">印章类型 *</label>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" />
                    <span>公章</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" />
                    <span>财务专用章</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" />
                    <span>法人章</span>
                  </label>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">申请凭证</label>
                <select
                  value={data.applicationType}
                  onChange={(e) => handleInputChange('applicationType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">否</option>
                  <option value="是">是</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">用印事由 *</label>
                <textarea
                  value={data.useReason}
                  onChange={(e) => handleInputChange('useReason', e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* 申请文件 */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">申请文件</h2>
              <button className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">用印文件 *</label>
                
                {attachments.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {attachments.map((attachment) => (
                      <div key={attachment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                        <div className="flex items-center space-x-3">
                          <FileText size={20} className="text-gray-500" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">{attachment.name}</div>
                            <div className="text-xs text-gray-500">2026-01-22</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <label className="flex items-center text-sm text-gray-600">
                            <input type="checkbox" className="mr-1" />
                            总经理签字
                          </label>
                          <label className="flex items-center text-sm text-gray-600">
                            <input type="checkbox" className="mr-1" />
                            法人签字
                          </label>
                          <span className="text-sm text-gray-500">份</span>
                          <span className="text-sm text-gray-500">2026-01-22</span>
                          <button
                            onClick={() => handleRemoveAttachment(attachment.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="mt-3">
                  <input type="file" className="hidden" onChange={handleFileSelect} multiple accept="image/*,.pdf" />
                  <button
                    onClick={handleUploadClick}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                  >
                    <Upload size={16} />
                    上传文件
                  </button>
                </div>
                
                {attachError && (
                  <div className="mt-2 flex items-center text-red-600 text-sm">
                    <AlertCircle size={16} className="mr-2" />
                    {attachError}
                  </div>
                )}
                
                <div className="mt-2 text-xs text-red-500">
                  *如需申请盖章，请务必对应文件。
                </div>
              </div>
            </div>
          </div>

          {/* 提交按钮 */}
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
            >
              保存
            </button>
            <button
              onClick={handleConfirm}
              disabled={isSubmitting}
              className={`px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center gap-2 ${
                isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isSubmitting ? '提交中...' : '提交'}
            </button>
          </div>
        </div>
      </div>

      {/* AI助手抽屉 - 对话窗口 */}
      {showAIAssistant && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowAIAssistant(false)}></div>
          <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">AI助手</h3>
              <button
                onClick={() => setShowAIAssistant(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            
            {/* 消息显示区域 */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              <div className="space-y-4">
                <div className="flex">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="bg-white rounded-lg p-3 max-w-[80%]">
                    <p className="text-sm text-gray-700">
                      您好！我可以帮您解答关于用印申请的任何问题。请告诉我您需要什么帮助？
                    </p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                    <User size={16} className="text-white" />
                  </div>
                  <div className="bg-blue-600 text-white rounded-lg p-3 max-w-[80%]">
                    <p className="text-sm">
                      用印申请需要准备哪些材料？
                    </p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="bg-white rounded-lg p-3 max-w-[80%]">
                    <p className="text-sm text-gray-700">
                      用印申请通常需要以下材料：1. 用印申请表 2. 相关证明文件 3. 领导审批签字 4. 法人授权委托书（如适用）
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* 输入区域 */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="请输入您的问题..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  发送
                </button>
              </div>
              
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-xs text-gray-500">快速问题:</span>
                <button className="text-xs text-blue-600 hover:text-blue-700">用印审批流程需要多长时间？</button>
                <button className="text-xs text-blue-600 hover:text-blue-700">公章和合同章的区别是什么？</button>
                <button className="text-xs text-blue-600 hover:text-blue-700">如何填写用印申请表？</button>
                <button className="text-xs text-blue-600 hover:text-blue-700">用印申请的注意事项</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SealApplication;