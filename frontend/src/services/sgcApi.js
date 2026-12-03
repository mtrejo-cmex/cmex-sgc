// src/services/sgcApi.js (o services.js)
const API_URL = import.meta.env.VITE_API_URL || '';
// Verifica que este prefijo coincida exactamente con app.include_router(..., prefix=...) en main.py
export const RUTA_BASE = `${API_URL}/api/v1/sgc`;

const getAuthHeaders = (customToken) => {
  const token = customToken || localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

async function request(endpoint, { signal, token, ...options } = {}) {
  const response = await fetch(`${RUTA_BASE}${endpoint}`, {
    ...options,
    signal,
    headers: {
      ...getAuthHeaders(token),
      ...options.headers,
    },
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error('No tienes autorización o tu sesión ha expirado.');
  }

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} en ${endpoint}`);
  }

  return response;
}

async function requestJson(endpoint, options = {}) {
  const res = await request(endpoint, options);
  const contentType = res.headers.get('content-type') || '';

  if (!contentType.includes('application/json')) {
    throw new Error(
      `Respuesta no JSON en ${RUTA_BASE}${endpoint} (${contentType}). Revisa el prefijo en main.py o el proxy en vite.config.js.`
    );
  }

  return res.json();
}

export const sgcApi = {
  getDocumentos: async ({ limit = 200, offset = 0, estado, signal } = {}) => {
    const params = new URLSearchParams({ limit, offset });
    if (estado) params.set('estado', estado);

    const data = await requestJson(`/documentos?${params}`, {
      signal,
      cache: 'no-store',
    });

    // Soporta tanto arreglo directo [...] como respuesta envuelta { items: [...] }
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.documentos)) return data.documentos;
    return [];
  },

  getTipos: ({ signal } = {}) => requestJson('/tipos', { signal }),

  getPoliticas: ({ signal } = {}) => requestJson('/politicas', { signal }),

  getCertificados: ({ signal } = {}) =>
    requestJson('/certificados', { signal, cache: 'no-store' }),

  getNorma: ({ signal } = {}) =>
    requestJson('/norma', { signal, cache: 'no-store' }),

  getDocumentoBlob: async (documentoId, { signal, token } = {}) => {
    const res = await request(`/documentos/${documentoId}/visualizar`, {
      signal,
      token,
    });

    const contentType = res.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const data = await res.json();
      return {
        esExterno: Boolean(data.es_externo),
        externalUrl: data.url || null,
        blob: null,
        contentType,
      };
    }

    return {
      esExterno: false,
      externalUrl: null,
      blob: await res.blob(),
      contentType,
    };
  },

  getPoliticaUrl: (path, descargar = false) =>
    `${RUTA_BASE}/politicas/visualizar?path=${encodeURIComponent(path)}${descargar ? '&descargar=true' : ''}`,

  getDocumentoUrl: (documentoId) =>
    `${RUTA_BASE}/documentos/${documentoId}/visualizar`,

  getAltaDireccion: ({ signal } = {}) =>
    requestJson('/alta-direccion', { signal, cache: 'no-store' }),

  getAltaDireccionUrl: (path, descargar = false) =>
    `${RUTA_BASE}/alta-direccion/visualizar?path=${encodeURIComponent(path)}${
      descargar ? '&descargar=true' : ''
    }`,

  getManualCalidad: async ({ signal } = {}) => {
    const res = await request('/manual-calidad', {
      signal,
      cache: 'no-store',
    });
    return res.json();
  },

  resolveUrl: (relativeUrl) =>
    relativeUrl?.startsWith('http') ? relativeUrl : `${API_URL}${relativeUrl}`,
};
