/**
 * API Client para conexión con el SII
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export interface SIIConnectionRequest {
  rut: string;
  claveTributaria: string;
}

export interface SIIConnectionResponse {
  success: boolean;
  message: string;
  data?: {
    authenticated: boolean;
    sessionId?: string;
    userInfo?: {
      nombre?: string;
      rut?: string;
      rutCompleto?: string;
      domicilio?: string;
      correo?: string;
    };
  };
  error?: string;
}

export interface SIISyncResponse {
  success: boolean;
  message: string;
  data?: {
    datosPersonales?: Record<string, any>;
    actividadesEconomicas?: any;
    bienesRaices?: any;
    facturasEmitidas?: any[];
    facturasRecibidas?: any[];
    boletasEmitidas?: any[];
    boletasRecibidas?: any[];
  };
  error?: string;
}

/**
 * Conecta con el SII usando RUT y Clave Tributaria
 */
export async function connectToSII(
  credentials: SIIConnectionRequest
): Promise<SIIConnectionResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/sii/connect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        rut: credentials.rut,
        claveTributaria: credentials.claveTributaria,
      }),
    });

    // Verificar si la respuesta tiene contenido
    const text = await response.text();
    
    if (!text || text.trim() === '') {
      throw new Error('El servidor no respondió. Asegúrate de que el servidor API esté corriendo en el puerto 3002.');
    }

    let data: SIIConnectionResponse;
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      throw new Error(`Respuesta inválida del servidor: ${text.substring(0, 100)}`);
    }

    if (!response.ok) {
      throw new Error(data.message || data.error || 'Error al conectar con el SII');
    }

    return data;
  } catch (error: any) {
    console.error('Error en connectToSII:', error);
    
    // Si es un error de red, dar un mensaje más claro
    if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')) {
      throw new Error('No se pudo conectar con el servidor API. Verifica que el servidor esté corriendo en el puerto 3002.');
    }
    
    throw new Error(error.message || 'Error al conectar con el SII');
  }
}

/**
 * Sincroniza datos del SII
 */
export async function syncSIIData(
  credentials: SIIConnectionRequest,
  sessionId?: string
): Promise<SIISyncResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/sii/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        rut: credentials.rut,
        claveTributaria: credentials.claveTributaria,
        sessionId,
      }),
    });

    // Verificar si la respuesta tiene contenido
    const text = await response.text();
    
    if (!text || text.trim() === '') {
      throw new Error('El servidor no respondió. Asegúrate de que el servidor API esté corriendo.');
    }

    let data: SIISyncResponse;
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      throw new Error(`Respuesta inválida del servidor: ${text.substring(0, 100)}`);
    }

    if (!response.ok) {
      throw new Error(data.message || data.error || 'Error al sincronizar datos del SII');
    }

    return data;
  } catch (error: any) {
    console.error('Error en syncSIIData:', error);
    
    // Si es un error de red, dar un mensaje más claro
    if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')) {
      throw new Error('No se pudo conectar con el servidor API. Verifica que el servidor esté corriendo.');
    }
    
    throw new Error(error.message || 'Error al sincronizar datos del SII');
  }
}

