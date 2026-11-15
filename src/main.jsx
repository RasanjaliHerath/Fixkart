import { StrictMode } from 'react'
import { MotionConfig } from 'motion/react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { CartProvider } from './context/CartContext.jsx'

import { AuthProvider } from './context/AuthContext.jsx'
import { AdminDemoProvider } from './context/AdminDemoContext.jsx'
import { AdminAuthProvider } from './context/AdminAuthContext.jsx'
import './index.css'
import './styles/homepage.css'
import './styles/shop.css'
import './styles/shop-overrides.css'
import './styles/phase6.css'
import './styles/phase09-integration.css'
import './styles/animations.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(<StrictMode><MotionConfig reducedMotion="user"><ThemeProvider><CartProvider><AuthProvider><AdminAuthProvider><AdminDemoProvider><App /></AdminDemoProvider></AdminAuthProvider></AuthProvider></CartProvider></ThemeProvider></MotionConfig></StrictMode>)
