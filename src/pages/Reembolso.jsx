import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { apiGet, apiPatch } from '../services/api.js'

import '../css/reembolso.css'

export default function Reembolso() {
  const navigate = useNavigate()
  const { id } = useParams() // id do pedido na rota /reembolso/:id

  // Pedido selecionado
  const [pedido, setPedido] = useState(null)

  // Produto relacionado ao pedido
  const [produto, setProduto] = useState(null)

  // Carregando dados
  const [loading, setLoading] = useState(false)

  // Mensagens de sucesso/erro
  const [mensagem, setMensagem] = useState(null)
  const [erro, setErro] = useState(null)

  // Busca dados do pedido e produto ao carregar
  useEffect(() => {
    async function load() {
      setLoading(true)
      setMensagem(null)
      setErro(null)

      try {
        // Busca pedido selecionado
        const pedidoData = await apiGet(`/pedidos/${id}`)
        setPedido(pedidoData)

        // Busca produto relacionado ao pedido
        // Regra: produtoId deve existir no pedido no db.json
        const produtoData = await apiGet(`/produtos/${pedidoData.produtoId}`)
        setProduto(produtoData)
      } catch (e) {
        setErro(e.message || 'Erro ao carregar reembolso')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id])

  // Ao clicar em confirmar, atualiza pedido e saldo do usuário via PATCH
  async function handleConfirmarReembolso() {
    setMensagem(null)
    setErro(null)

    try {
      // Estado de segurança
      if (!pedido) return

      // 1) Atualizar status do pedido
      const novoStatus = { status: 'reembolso_solicitado' }
      const pedidoAtualizado = await apiPatch(`/pedidos/${pedido.id}`, novoStatus)
      setPedido(pedidoAtualizado)

      // 2) Buscar usuário atual para somar saldo
      const usuario = await apiGet(`/usuarios/${pedido.usuarioId}`)

      // 3) Somar valor pago ao saldo
      const valorPago = Number(pedido.valor_pago)
      // O json-server usa a propriedade "carteira_saldo"
      const novoSaldo = Number(usuario.carteira_saldo) + valorPago

      // 4) Atualizar usuário com PATCH
      await apiPatch(`/usuarios/${usuario.id}`, { carteira_saldo: novoSaldo })

      // 5) Mensagem e retorno à home
      setMensagem('Reembolso solicitado com sucesso')

      // Pequeno delay para o usuário enxergar a mensagem
      setTimeout(() => {
        // Retorna para a página inicial após atualizar pedido e saldo
        navigate('/')
      }, 900)
    } catch (e) {
      setErro(e.message || 'Erro ao confirmar reembolso')
    }
  }

  // Valor pago mostrado (se pedido existir)
  const valorPago = useMemo(() => {
    if (!pedido) return null
    return pedido.valor_pago
  }, [pedido])

  return (
    <div className="page">
      <h1>Reembolso</h1>

      {loading && <p>Carregando dados do pedido...</p>}
      {erro && <p className="error">{erro}</p>}

      {mensagem && <p className="success">{mensagem}</p>}

      {/* Card principal com dados do pedido e produto */}
      {pedido && produto && (
        <div className="card">
          <h2>{produto.nome}</h2>
          <p className="desc">{produto.descricao}</p>

          <div><strong>Valor pago:</strong> R$ {valorPago}</div>
          <div><strong>Status atual:</strong> {pedido.status}</div>

          {/* Botão pedido pelo desafio */}
          <button className="btn" onClick={handleConfirmarReembolso}>
            Confirmar Reembolso
          </button>

          <button className="btn secondary" onClick={() => navigate('/')}
            style={{ marginTop: '10px' }}
          >
            Voltar
          </button>
        </div>
      )}
    </div>
  )
}

