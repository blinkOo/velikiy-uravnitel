import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import pb from '../pocketbase/init'

export default function Home() {
  const navigate = useNavigate()
  const [groupName, setGroupName] = useState('')
  const [userName, setUserName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCreateGroup = async (e) => {
    e.preventDefault()
    
    if (!groupName.trim() || !userName.trim()) {
      setError('Введите название группы и ваше имя')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Создаём группу
      const group = await pb.collection('groups').create({
        name: groupName.trim(),
        inviteCode: Math.random().toString(36).substring(2, 10),
        expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
      })

      // Создаём первого участника
      await pb.collection('members').create({
        groupId: group.id,
        name: userName.trim()
      })

      // Переходим в группу
      navigate(`/group/${group.id}`)
    } catch (err) {
      console.error('Ошибка создания группы:', err)
      setError('Не удалось создать группу. Проверьте подключение.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Создать новую группу</h2>
        
        <form onSubmit={handleCreateGroup} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Название группы
            </label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Например: Квартира, Поездка, Мероприятие"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ваше имя
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Как вас называть в группе"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              disabled={loading}
            />
          </div>

          {error && (
            <div className="text-danger text-sm">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Создание...' : 'Создать группу'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium mb-2">Как это работает?</h3>
        <ol className="space-y-2 text-gray-600">
          <li className="flex items-start">
            <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm mr-2">1</span>
            <span>Создайте группу и укажите ваше имя</span>
          </li>
          <li className="flex items-start">
            <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm mr-2">2</span>
            <span>Поделитесь ссылкой с участниками</span>
          </li>
          <li className="flex items-start">
            <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm mr-2">3</span>
            <span>Добавляйте расходы и следите за балансом</span>
          </li>
          <li className="flex items-start">
            <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm mr-2">4</span>
            <span>Сервис автоматически рассчитает кто кому должен</span>
          </li>
        </ol>
      </div>

      <div className="text-center text-sm text-gray-500">
        <p>Данные хранятся 90 дней, затем автоматически удаляются</p>
      </div>
    </div>
  )
}
