import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Group from './pages/Group'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            ⚖️ Великий Уравнитель
          </h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/group/:groupId" element={<Group />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
