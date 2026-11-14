import { useContext } from 'react'
import { AdminDemoContext } from '../context/AdminDemoState.js'
export default function useAdminDemo(){const context=useContext(AdminDemoContext);if(!context)throw new Error('useAdminDemo must be used inside AdminDemoProvider');return context}
