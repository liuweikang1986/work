import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/MainLayout'
import MessageSend from './pages/MessageSend'
import MessageLedger from './pages/MessageLedger'
import MessageDetail from './pages/MessageDetail'

function App() {
  return (
    <div className="app-container">
      <MainLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/message-send" replace />} />
          <Route path="/message-send" element={<MessageSend />} />
          <Route path="/message-ledger" element={<MessageLedger />} />
          <Route path="/message-detail/:id" element={<MessageDetail />} />
        </Routes>
      </MainLayout>
    </div>
  )
}

export default App
