import PocketBase from 'pocketbase'

// PocketBase конфигурация
const PB_URL = import.meta.env.VITE_PB_URL || window.location.origin

const pb = new PocketBase(PB_URL)

// Правила коллекций разрешают доступ без авторизации
// (groups, members, expenses = createRule/listRule/viewRule = "true")

console.log('✅ PocketBase инициализирован:', PB_URL)

export default pb
