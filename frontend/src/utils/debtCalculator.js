/**
 * Калькулятор долгов для группы расходов
 * Возвращает кто кому сколько должен
 */

/**
 * @param {Array} expenses - Массив расходов
 * @param {Array} members - Массив участников
 * @returns {Object} - Расчёт долгов
 */
export function calculateDebts(expenses, members) {
  if (!expenses || expenses.length === 0 || !members || members.length === 0) {
    return {
      balances: {},
      debts: [],
      totalPaid: 0
    }
  }

  // Шаг 1: Считаем кто сколько заплатил
  const balances = {}
  members.forEach(member => {
    balances[member.id] = 0
  })

  let totalPaid = 0

  expenses.forEach(expense => {
    const amount = parseFloat(expense.amount) || 0
    totalPaid += amount

    // Если expense.splitEqually = true, делим поровну
    if (expense.splitEqually) {
      const share = amount / members.length
      members.forEach(member => {
        if (member.id === expense.paidBy) {
          balances[member.id] += amount - share
        } else {
          balances[member.id] -= share
        }
      })
    } else {
      // Иначе платит только тот кто указал
      if (expense.paidBy) {
        balances[expense.paidBy] += amount
      }
    }
  })

  // Шаг 2: Считаем кто кому должен
  const debtors = []
  const creditors = []

  Object.entries(balances).forEach(([memberId, balance]) => {
    const member = members.find(m => m.id === memberId)
    const name = member?.name || 'Unknown'
    
    if (balance < 0) {
      debtors.push({ id: memberId, name, amount: Math.abs(balance) })
    } else if (balance > 0) {
      creditors.push({ id: memberId, name, amount: balance })
    }
  })

  // Шаг 3: Генерируем транзакции для погашения
  const debts = []
  let debtorIdx = 0
  let creditorIdx = 0

  while (debtorIdx < debtors.length && creditorIdx < creditors.length) {
    const debtor = debtors[debtorIdx]
    const creditor = creditors[creditorIdx]
    
    const amount = Math.min(debtor.amount, creditor.amount)
    
    if (amount > 0.01) { // Избегаем копеек
      debts.push({
        from: debtor,
        to: creditor,
        amount: Math.round(amount * 100) / 100
      })
    }

    debtor.amount -= amount
    creditor.amount -= amount

    if (debtor.amount < 0.01) debtorIdx++
    if (creditor.amount < 0.01) creditorIdx++
  }

  return {
    balances: Object.fromEntries(
      Object.entries(balances).map(([id, balance]) => [
        id,
        Math.round(balance * 100) / 100
      ])
    ),
    debts,
    totalPaid: Math.round(totalPaid * 100) / 100
  }
}

/**
 * Форматирование суммы
 */
export function formatAmount(amount, currency = 'RUB') {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount)
}
