import { Route, Routes } from 'react-router-dom'
import Home from '../pages/Home.jsx'
import Reembolso from '../pages/Reembolso.jsx'

// Define as rotas da SPA
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/reembolso/:id" element={<Reembolso />} />
    </Routes>
  )
}

