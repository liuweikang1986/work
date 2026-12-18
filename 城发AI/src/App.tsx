import UnifiedChat from './components/UnifiedChat'
import SealApplication from './pages/SealApplication'
import Sidebar from './components/Sidebar'
import { useState } from 'react'

function App() {
  const [selected, setSelected] = useState('ai')

  const renderContent = () => {
    switch (selected) {
      case 'ai':
        return <UnifiedChat />
      case 'seal':
        return <SealApplication />
      case 'qa':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-gray-500">
              <div className="text-lg font-medium mb-2">通用问答</div>
              <div className="text-sm">该功能尚未实现（占位），请切换到其他功能。</div>
            </div>
          </div>
        )
      case 'knowledge':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-gray-500">
              <div className="text-lg font-medium mb-2">知识库检索</div>
              <div className="text-sm">该功能尚未实现（占位），请切换到其他功能。</div>
            </div>
          </div>
        )
      default:
        return <UnifiedChat />
    }
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar selected={selected} onSelect={setSelected} />
      <main className="flex-1 h-screen overflow-auto">
        {renderContent()}
      </main>
    </div>
  )
}

export default App
