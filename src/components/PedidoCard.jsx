export default function PedidoCard({ pedido, onSolicitarReembolso }) {
  // Card simples para exibir as informações do pedido
  return (
    <div className="card">
      <div><strong>ID do pedido:</strong> {pedido.id}</div>
      <div><strong>Data:</strong> {pedido.data}</div>
      <div><strong>Status:</strong> {pedido.status}</div>
      <div><strong>Valor pago:</strong> R$ {pedido.valor_pago}</div>

      {/* Regra visual: quando pendente, mostra mensagem */}
      {pedido.status === 'pendente' && (
        <div className="statusPending">Pedido pendente</div>
      )}

      {/* Regra visual: quando entregue, mostra botão para solicitar reembolso */}
      {pedido.status === 'entregue' && (
        <button
          className="btn"
          onClick={() => onSolicitarReembolso(pedido.id)}
        >
          Solicitar Reembolso
        </button>
      )}
    </div>
  )
}

