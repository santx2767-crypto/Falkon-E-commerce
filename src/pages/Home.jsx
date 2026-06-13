import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PedidoCard from '../components/PedidoCard.jsx'
import usePedidos from '../hooks/usePedidos.js'
import { apiGet, apiPatch } from '../services/api.js'

import '../css/home.css'

export default function Home() {
  // Navegador para mudar de rota
  const navigate = useNavigate()


  // Dados do usuário (fixo id = 2)
  const [usuario, setUsuario] = useState(null)

  // Estado de carregamento do usuário
  const [loadingUsuario, setLoadingUsuario] = useState(false)

  // Erro ao carregar usuário
  const [errorUsuario, setErrorUsuario] = useState(null)

  // Hook que busca pedidos
  const { pedidos, loading, error, refreshPedidos } = usePedidos()

  // Busca usuário ao carregar a página
  useEffect(() => {
    async function loadUsuario() {
      setLoadingUsuario(true)
      setErrorUsuario(null)

      try {
        const data = await apiGet('/usuarios/2')
        setUsuario(data)
      } catch (err) {
        setErrorUsuario(err.message || 'Erro ao carregar usuário')
      } finally {
        setLoadingUsuario(false)
      }
    }

    loadUsuario()
  }, [])

  // Navega para /reembolso/:id quando clicar no botão
  function handleSolicitarReembolso(idPedido) {
    // Atualiza localmente a lista (não obrigatório, mas ajuda a manter consistente)
    refreshPedidos()
    navigate(`/reembolso/${idPedido}`)
  }

  // Estado do botão de reset (demo)
  const [demoResetLoading, setDemoResetLoading] = useState(false)
  const [demoResetMensagem, setDemoResetMensagem] = useState(null)
  const [demoResetErro, setDemoResetErro] = useState(null)

  // Reset para facilitar demonstração em sala
  async function handleResetarDadosDemo() {
    setDemoResetLoading(true)
    setDemoResetMensagem(null)
    setDemoResetErro(null)

    try {
      // 1) Resetar saldo do usuário 2 para 300
      await apiPatch('/usuarios/2', { carteira_saldo: 300 })

      // 2) Resetar status dos pedidos 101 e 103 para "entregue" (para o botão voltar a aparecer)
      await apiPatch('/pedidos/101', { status: 'entregue' })
      await apiPatch('/pedidos/103', { status: 'entregue' })

      // 3) Recarregar dados via React (sem reload de página)
      const usuarioAtualizado = await apiGet('/usuarios/2')
      setUsuario(usuarioAtualizado)
      await refreshPedidos()

      // 4) Mensagem de sucesso
      setDemoResetMensagem('Dados de demonstração resetados com sucesso!')
    } catch (e) {
      setDemoResetErro(e.message || 'Erro ao resetar dados (demo)')
    } finally {
      setDemoResetLoading(false)
    }
  }

  return (
    <div className="page">
      <h1>Falkon E-commerce - Autoatendimento</h1>

      {/* Botão de demonstração (não afeta o restante do sistema) */}
      <div style={{ marginBottom: '12px' }}>
        <button
          className="btn demo"
          onClick={handleResetarDadosDemo}
          disabled={demoResetLoading}
          title="Funcionalidade de demonstração para sala"
        >
          Resetar Dados (Demo)
        </button>
      </div>

      {demoResetLoading && <p>Resetando dados...</p>}
      {demoResetMensagem && <p className="success">{demoResetMensagem}</p>}
      {demoResetErro && <p className="error">{demoResetErro}</p>}

      {/* Se usuário estiver carregando, mostra mensagem simples */}
      {loadingUsuario && <p>Carregando usuário...</p>}
      {errorUsuario && <p className="error">{errorUsuario}</p>}

      {/* Exibe dados do usuário quando disponível */}
      {usuario && (
        <div className="userBox">
          <div><strong>Nome:</strong> {usuario.nome}</div>
          <div><strong>Email:</strong> {usuario.email}</div>
          <div><strong>Saldo da carteira:</strong> R$ {usuario.carteira_saldo}</div>
        </div>
      )}

      <h2>Seus pedidos</h2>

      {/* Estados do hook de pedidos */}
      {loading && <p>Carregando pedidos...</p>}
      {error && <p className="error">{error}</p>}

      {/* Lista de cards */}
      <div className="cards">
        {pedidos.map((pedido) => (
          <PedidoCard
            key={pedido.id}
            pedido={pedido}
            onSolicitarReembolso={handleSolicitarReembolso}
          />
        ))}
      </div>
    </div>
  )
}

