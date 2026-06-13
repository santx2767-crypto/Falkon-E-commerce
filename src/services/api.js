const API_BASE = 'http://localhost:3000'

// Função utilitária para buscar dados com fetch
export async function apiGet(path) {
  const response = await fetch(`${API_BASE}${path}`)
  if (!response.ok) {
    throw new Error(`GET ${path} falhou. Status: ${response.status}`)
  }
  return response.json()
}

// Função utilitária para atualizar dados via PATCH
export async function apiPatch(path, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })

  if (!response.ok) {
    throw new Error(`PATCH ${path} falhou. Status: ${response.status}`)
  }

  return response.json()
}

