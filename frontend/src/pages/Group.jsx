import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import pb from '../pocketbase/init'
import { calculateDebts, formatAmount } from '../utils/debtCalculator'

export default function Group() {
  const { groupId } = useParams()
  const [group, setGroup] = useState(null)
  const [members, setMembers] = useState([])
  const [expenses, setExpenses] = useState([])
  const [newExpense, setNewExpense] = useState({ description: '', amount: '', paidBy: '' })
  const [newMemberName, setNewMemberName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Загрузка группы
  useEffect(() => {
    const loadGroup = async () => {
      try {
        const data = await pb.collection('groups').getOne(groupId)
        setGroup(data)
      } catch (err) {
        console.error('Ошибка загрузки группы:', err)
        setError('Группа не найдена')
      } finally {
        setLoading(false)
      }
    }
    loadGroup()
  }, [groupId])

  // Подписка на участников (real-time)
  useEffect(() => {
    if (!groupId) return

    // Загружаем начальные данные
    pb.collection('members').getFullList({
      filter: `groupId = "${groupId}"`
    }).then(setMembers)

    // Подписываемся на изменения
    const unsubMembers = pb.collection('members').subscribe('*', (e) => {
      if (e.record.groupId === groupId) {
        pb.collection('members').getFullList({
          filter: `groupId = "${groupId}"`
        }).then(setMembers)
      }
    })

    return () => {
      pb.collection('members').unsubscribe('*')
    }
  }, [groupId])

  // Подписка на расходы (real-time)
  useEffect(() => {
    if (!groupId) return

    // Загружаем начальные данные
    pb.collection('expenses').getFullList({
      filter: `groupId = "${groupId}"`
    }).then(setExpenses)

    // Подписываемся на изменения
    const unsubExpenses = pb.collection('expenses').subscribe('*', (e) => {
      if (e.record.groupId === groupId) {
        pb.collection('expenses').getFullList({
          filter: `groupId = "${groupId}"`
        }).then(setExpenses)
      }
    })

    return () => {
      pb.collection('expenses').unsubscribe('*')
    }
  }, [groupId])

  const handleAddExpense = async (e) => {
    e.preventDefault()
    
    if (!newExpense.description || !newExpense.amount || !newExpense.paidBy) return

    try {
      await pb.collection('expenses').create({
        groupId,
        description: newExpense.description,
        amount: parseFloat(newExpense.amount),
        paidBy: newExpense.paidBy,
        splitEqually: true
      })
      setNewExpense({ description: '', amount: '', paidBy: '' })
    } catch (err) {
      console.error('Ошибка добавления расхода:', err)
    }
  }

  const handleAddMember = async (e) => {
    e.preventDefault()
    if (!newMemberName.trim()) return
    
    try {
      await pb.collection('members').create({
        groupId,
        name: newMemberName.trim()
      })
      setNewMemberName('')
    } catch (err) {
      console.error('Ошибка добавления участника:', err)
    }
  }

  const debtData = calculateDebts(expenses, members)

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-danger text-xl mb-4">{error}</p>
        <a href="/" className="text-primary underline mt-4 inline-block">← Вернуться на главную</a>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-gray-600">Загрузка группы...</p>
      </div>
    )
  }

  if (!group) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">Группа не найдена</p>
        <a href="/" className="text-primary underline mt-4 inline-block">← Вернуться на главную</a>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Информация о группе */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-2">{group.name}</h2>
        <p className="text-gray-600 mb-4">
          Участники: {members.length} | Расходы: {expenses.length} | Всего: {formatAmount(debtData.totalPaid)}
        </p>
        
        <div className="bg-gray-100 p-3 rounded-md">
          <p className="text-sm text-gray-600 mb-1">Ссылка для приглашения:</p>
          <code className="text-primary break-all">
            {window.location.origin}/group/{groupId}
          </code>
        </div>
      </div>

      {/* Калькулятор долгов */}
      {debtData.debts.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">⚖️ Кто кому должен</h3>
          <div className="space-y-2">
            {debtData.debts.map((debt, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <span>
                  <span className="font-medium">{debt.from.name}</span>
                  <span className="text-gray-600 mx-2">→</span>
                  <span className="font-medium">{debt.to.name}</span>
                </span>
                <span className="font-bold text-secondary">{formatAmount(debt.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Форма добавления расхода */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Добавить расход</h3>
        <form onSubmit={handleAddExpense} className="space-y-4">
          <div>
            <input
              type="text"
              value={newExpense.description}
              onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
              placeholder="Описание (например: Продукты)"
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              value={newExpense.amount}
              onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
              placeholder="Сумма"
              className="px-3 py-2 border border-gray-300 rounded-md"
              step="0.01"
            />
            <select
              value={newExpense.paidBy}
              onChange={(e) => setNewExpense({...newExpense, paidBy: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Кто платил</option>
              {members.map(member => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="w-full bg-primary text-white py-2 rounded-md hover:bg-indigo-700">
            Добавить
          </button>
        </form>
      </div>

      {/* Список расходов */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Расходы</h3>
        {expenses.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Пока нет расходов</p>
        ) : (
          <div className="space-y-2">
            {expenses.map(expense => {
              const payer = members.find(m => m.id === expense.paidBy)
              return (
                <div key={expense.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
                  <div>
                    <p className="font-medium">{expense.description}</p>
                    <p className="text-sm text-gray-600">Оплатил: {payer?.name || 'Unknown'}</p>
                  </div>
                  <span className="font-bold">{formatAmount(expense.amount)}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Участники */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Участники ({members.length})</h3>
        
        <form onSubmit={handleAddMember} className="mb-4 flex gap-2">
          <input
            type="text"
            value={newMemberName}
            onChange={(e) => setNewMemberName(e.target.value)}
            placeholder="Имя участника"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
          />
          <button type="submit" className="bg-primary text-white px-4 py-2 rounded-md hover:bg-indigo-700">
            Добавить
          </button>
        </form>
        
        <div className="flex flex-wrap gap-2">
          {members.map(member => (
            <span key={member.id} className="px-3 py-1 bg-primary text-white rounded-full text-sm">
              {member.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
