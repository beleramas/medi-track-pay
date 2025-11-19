import type { VercelRequest, VercelResponse } from '@vercel/node';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

chromium.setGraphicsMode(false);

interface SIISyncRequest {
  rut: string;
  claveTributaria: string;
  sessionId?: string;
}

interface SIISyncResponse {
  success: boolean;
  message: string;
  data?: {
    facturas?: any[];
    declaraciones?: any[];
    pagos?: any[];
  };
  error?: string;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<VercelResponse> {
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      message: 'Method not allowed' 
    });
  }

  const { rut, claveTributaria, sessionId }: SIISyncRequest = req.body;

  if (!rut || !claveTributaria) {
    return res.status(400).json({
      success: false,
      message: 'RUT y Clave Tributaria son requeridos',
    });
  }

  // Esta función sincronizará datos del SII después de autenticarse
  // Por ahora retornamos un placeholder
  // TODO: Implementar extracción de facturas, declaraciones, etc.

  return res.status(200).json({
    success: true,
    message: 'Sincronización iniciada (en desarrollo)',
    data: {
      facturas: [],
      declaraciones: [],
      pagos: [],
    },
  });
}

