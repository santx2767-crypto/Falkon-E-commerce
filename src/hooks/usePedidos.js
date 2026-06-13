import { useEffect, useState } from 'react'
import { apiGet } from '../services/api.js'

// Hook reutilizável: busca e controla lista de pedidos
export default function usePedidos() {
  // Armazena lista de pedidos do usuário
  const [pedidos, setPedidos] = useState([])

  // Controla estado de carregamento
  const [loading, setLoading] = useState(false)

  // Controla erros da API
  const [error, setError] = useState(null)

  // Busca pedidos ao montar (carregamento inicial)
  useEffect(() => {
    async function loadPedidos() {
      setLoading(true)
      setError(null)

      try {
        // Regra do desafio: usuário fixo id = 2
        const data = await apiGet('/pedidos?usuarioId=2')
        setPedidos(data)
      } catch (err) {
        setError(err.message || 'Erro ao carregar pedidos')
      } finally {
        setLoading(false)
      }
    }

    loadPedidos()
  }, [])

  // Permite atualizar a lista local após alterações
  async function refreshPedidos() {
    const data = await apiGet('/pedidos?usuarioId=2')
    setPedidos(data)
  }

  return { pedidos, loading, error, refreshPedidos }
}

