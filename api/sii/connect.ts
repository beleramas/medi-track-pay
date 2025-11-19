import type { VercelRequest, VercelResponse } from '@vercel/node';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

// Configurar Chromium para Vercel
chromium.setGraphicsMode(false);

interface SIILoginRequest {
  rut: string;
  claveTributaria: string;
}

interface SIIConnectionResponse {
  success: boolean;
  message: string;
  data?: {
    authenticated: boolean;
    sessionId?: string;
    userInfo?: {
      nombre?: string;
      rut?: string;
    };
  };
  error?: string;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<VercelResponse> {
  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      message: 'Method not allowed' 
    });
  }

  const { rut, claveTributaria }: SIILoginRequest = req.body;

  // Validar entrada
  if (!rut || !claveTributaria) {
    return res.status(400).json({
      success: false,
      message: 'RUT y Clave Tributaria son requeridos',
    });
  }

  // Limpiar RUT (quitar puntos y guiones)
  const rutLimpio = rut.replace(/[.\-]/g, '');

  let browser;
  try {
    // Inicializar Puppeteer
    browser = await puppeteer.launch({
      args: process.env.VERCEL 
        ? chromium.args 
        : ['--no-sandbox', '--disable-setuid-sandbox'],
      executablePath: process.env.VERCEL
        ? await chromium.executablePath()
        : process.env.PUPPETEER_EXECUTABLE_PATH || 'chromium',
      headless: true,
      defaultViewport: {
        width: 1280,
        height: 720,
      },
    });

    const page = await browser.newPage();

    // Configurar user agent para parecer un navegador real
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // Navegar a la página de login del SII
    const loginUrl = 'https://zeusr.sii.cl//AUT2000/InicioAutenticacion/IngresoRutClave.html?https://misiir.sii.cl/cgi_misii/siihome.cgi';
    
    console.log('Navegando a:', loginUrl);
    await page.goto(loginUrl, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });

    // Esperar a que el formulario esté cargado
    await page.waitForSelector('input[name="rut"], input[type="text"]', {
      timeout: 10000,
    });

    // Buscar los campos del formulario
    // El SII puede tener diferentes estructuras, intentamos múltiples selectores
    const rutInput = await page.$('input[name="rut"]') || 
                     await page.$('input[type="text"]') ||
                     await page.$('#rut') ||
                     await page.$('input[placeholder*="RUT"]');

    const passwordInput = await page.$('input[name="clave"]') ||
                          await page.$('input[type="password"]') ||
                          await page.$('#clave') ||
                          await page.$('input[placeholder*="Clave"]');

    if (!rutInput || !passwordInput) {
      throw new Error('No se pudieron encontrar los campos del formulario');
    }

    // Limpiar campos y llenar credenciales
    await rutInput.click({ clickCount: 3 });
    await rutInput.type(rutLimpio, { delay: 100 });

    await passwordInput.click({ clickCount: 3 });
    await passwordInput.type(claveTributaria, { delay: 100 });

    // Buscar y hacer clic en el botón de ingreso
    const submitButton = await page.$('button[type="submit"]') ||
                         await page.$('input[type="submit"]') ||
                         await page.$('button:contains("INGRESAR")') ||
                         await page.$('button:contains("Ingresar")');

    if (!submitButton) {
      // Intentar buscar por texto
      const buttons = await page.$$('button');
      let found = false;
      for (const button of buttons) {
        const text = await page.evaluate(el => el.textContent, button);
        if (text && (text.includes('INGRESAR') || text.includes('Ingresar'))) {
          await button.click();
          found = true;
          break;
        }
      }
      if (!found) {
        throw new Error('No se encontró el botón de ingreso');
      }
    } else {
      await submitButton.click();
    }

    // Esperar a que la navegación ocurra (éxito o error)
    await page.waitForNavigation({
      waitUntil: 'networkidle2',
      timeout: 15000,
    });

    // Verificar si el login fue exitoso
    const currentUrl = page.url();
    const pageContent = await page.content();

    // El SII redirige a diferentes URLs según el resultado
    const loginExitoso = 
      currentUrl.includes('misiir.sii.cl') ||
      currentUrl.includes('siihome') ||
      (!currentUrl.includes('InicioAutenticacion') && 
       !pageContent.includes('RUT') && 
       !pageContent.includes('Clave Tributaria'));

    if (loginExitoso) {
      // Intentar extraer información del usuario
      let userInfo = {};
      try {
        const nombreElement = await page.$('.nombre-usuario, .user-name, [class*="nombre"]');
        if (nombreElement) {
          const nombre = await page.evaluate(el => el.textContent, nombreElement);
          userInfo = { nombre: nombre?.trim() };
        }
      } catch (e) {
        console.log('No se pudo extraer nombre de usuario:', e);
      }

      // Obtener cookies de sesión
      const cookies = await page.cookies();
      const sessionCookie = cookies.find(c => 
        c.name.includes('session') || 
        c.name.includes('JSESSIONID') ||
        c.name.includes('SII')
      );

      const response: SIIConnectionResponse = {
        success: true,
        message: 'Conexión exitosa con el SII',
        data: {
          authenticated: true,
          sessionId: sessionCookie?.value || 'session-active',
          userInfo: {
            rut: rutLimpio,
            ...userInfo,
          },
        },
      };

      await browser.close();
      return res.status(200).json(response);
    } else {
      // Verificar si hay mensaje de error
      let errorMessage = 'Credenciales inválidas';
      try {
        const errorElement = await page.$('.error, .mensaje-error, [class*="error"]');
        if (errorElement) {
          const errorText = await page.evaluate(el => el.textContent, errorElement);
          if (errorText) {
            errorMessage = errorText.trim();
          }
        }
      } catch (e) {
        console.log('No se pudo extraer mensaje de error:', e);
      }

      await browser.close();
      return res.status(401).json({
        success: false,
        message: 'Error en la autenticación',
        error: errorMessage,
      });
    }
  } catch (error: any) {
    console.error('Error en conexión SII:', error);
    
    if (browser) {
      await browser.close();
    }

    return res.status(500).json({
      success: false,
      message: 'Error al conectar con el SII',
      error: error.message || 'Error desconocido',
    });
  }
}

