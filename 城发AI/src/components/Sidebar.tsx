import React from 'react'

const items = [
  { key: 'qa', label: '通用问答' },
  { key: 'knowledge', label: '知识库检索' },
  { key: 'ai', label: 'AI助手' },
  { key: 'seal', label: '用印申请' }
]

const Sidebar: React.FC<{ selected: string; onSelect: (key: string) => void }> = ({ selected, onSelect }) => {
  return (
    <aside className="w-64 bg-white border-r h-screen flex flex-col">
      <div className="px-6 py-6 border-b">
        <h2 className="text-lg font-semibold">导航</h2>
      </div>
      <nav className="flex-1 px-2 py-4">
        {items.map((it) => (
          <button
            key={it.key}
            onClick={() => onSelect(it.key)}
            className={`w-full text-left px-4 py-3 rounded-md mb-2 transition-colors ${
              selected === it.key ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            {it.label}
          </button>
        ))}
      </nav>
      <div className="px-4 py-4 border-t text-xs text-gray-500">版本 1.0.0</div>
    </aside>
  )
}

export default Sidebar
