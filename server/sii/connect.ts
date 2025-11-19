import puppeteer from 'puppeteer';
import fs from 'fs';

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
      rutCompleto?: string;
      domicilio?: string;
      correo?: string;
    };
  };
  error?: string;
}

export async function connectSII(
  body: SIILoginRequest
): Promise<SIIConnectionResponse> {
  const { rut, claveTributaria } = body;

  // Validar entrada
  if (!rut || !claveTributaria) {
    return {
      success: false,
      message: 'RUT y Clave Tributaria son requeridos',
    };
  }

  // Limpiar RUT (quitar puntos y guiones)
  const rutLimpio = rut.replace(/[.\-]/g, '');

  let browser;
  try {
    console.log('🚀 Iniciando Puppeteer...');
    
    // Para desarrollo local, usar Chrome instalado
    const executablePath = process.env.PUPPETEER_EXECUTABLE_PATH || 
      getChromePath();

    browser = await puppeteer.launch({
      headless: process.env.HEADLESS !== 'false' ? 'new' : false, // Usar nuevo headless mode
      executablePath,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--disable-blink-features=AutomationControlled',
      ],
      defaultViewport: {
        width: 1280,
        height: 720,
      },
    });

    const page = await browser.newPage();

    // Configurar user agent
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // Navegar a la página de login del SII
    const loginUrl = 'https://zeusr.sii.cl//AUT2000/InicioAutenticacion/IngresoRutClave.html?https://misiir.sii.cl/cgi_misii/siihome.cgi';
    
    console.log('🌐 Navegando a:', loginUrl);
    await page.goto(loginUrl, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });

    // Esperar a que el formulario esté cargado
    console.log('⏳ Esperando formulario...');
    await page.waitForSelector('input[type="text"], input[name*="rut"], input[id*="rut"]', {
      timeout: 10000,
    });

    // Verificar si hay reCAPTCHA
    console.log('🔍 Verificando presencia de reCAPTCHA...');
    const hasRecaptcha = await page.evaluate(() => {
      // Buscar iframe de reCAPTCHA
      const recaptchaIframe = document.querySelector('iframe[src*="recaptcha"], iframe[title*="reCAPTCHA" i]');
      if (recaptchaIframe) return true;
      
      // Buscar div de reCAPTCHA
      const recaptchaDiv = document.querySelector('.g-recaptcha, [class*="recaptcha" i], [id*="recaptcha" i]');
      if (recaptchaDiv) return true;
      
      // Buscar por texto
      const bodyText = document.body.innerText || '';
      if (bodyText.includes('recaptcha') || bodyText.includes('I\'m not a robot')) {
        return true;
      }
      
      return false;
    });

    if (hasRecaptcha) {
      console.log('⚠️ reCAPTCHA detectado en la página');
      
      // Si está en modo headless, sugerir cambiar a modo visible
      if (process.env.HEADLESS !== 'false') {
        console.log('💡 Sugerencia: Ejecuta con HEADLESS=false para resolver el CAPTCHA manualmente');
        console.log('   Ejemplo: HEADLESS=false npm run dev:server');
      } else {
        console.log('⏳ Modo visible activado. Por favor, resuelve el reCAPTCHA manualmente...');
        console.log('⏳ Esperando 30 segundos para que resuelvas el CAPTCHA...');
        
        // Esperar a que el usuario resuelva el CAPTCHA
        await page.waitForTimeout(30000);
        
        // Verificar si el CAPTCHA fue resuelto
        const recaptchaResolved = await page.evaluate(() => {
          // Buscar el token de reCAPTCHA
          const response = document.querySelector('textarea[name="g-recaptcha-response"]');
          if (response && (response as HTMLTextAreaElement).value) {
            return true;
          }
          
          // Verificar si el iframe de reCAPTCHA ya no está visible
          const iframe = document.querySelector('iframe[src*="recaptcha"]');
          if (iframe) {
            const style = window.getComputedStyle(iframe);
            if (style.display === 'none' || style.visibility === 'hidden') {
              return true;
            }
          }
          
          return false;
        });
        
        if (recaptchaResolved) {
          console.log('✅ reCAPTCHA resuelto correctamente');
        } else {
          console.log('⚠️ reCAPTCHA podría no estar resuelto. Continuando de todas formas...');
        }
      }
    } else {
      console.log('✅ No se detectó reCAPTCHA en la página');
    }

    // Tomar screenshot para debugging (opcional)
    if (process.env.DEBUG === 'true') {
      await page.screenshot({ path: 'debug-login-page.png' });
      console.log('📸 Screenshot guardado: debug-login-page.png');
    }

    // Buscar los campos del formulario - múltiples selectores posibles
    const rutInput = await page.$('input[name="rut"]') || 
                     await page.$('input[id="rut"]') ||
                     await page.$('input[type="text"]') ||
                     await page.$('input[placeholder*="RUT" i]') ||
                     await page.$('input[placeholder*="rut" i]');

    const passwordInput = await page.$('input[name="clave"]') ||
                          await page.$('input[id="clave"]') ||
                          await page.$('input[type="password"]') ||
                          await page.$('input[placeholder*="Clave" i]') ||
                          await page.$('input[placeholder*="clave" i]');

    if (!rutInput || !passwordInput) {
      // Intentar obtener todos los inputs para debugging
      const allInputs = await page.$$('input');
      console.log('🔍 Inputs encontrados:', allInputs.length);
      for (let i = 0; i < allInputs.length; i++) {
        const input = allInputs[i];
        const name = await page.evaluate(el => el.getAttribute('name'), input);
        const id = await page.evaluate(el => el.getAttribute('id'), input);
        const type = await page.evaluate(el => el.getAttribute('type'), input);
        const placeholder = await page.evaluate(el => el.getAttribute('placeholder'), input);
        console.log(`  Input ${i}: name="${name}", id="${id}", type="${type}", placeholder="${placeholder}"`);
      }
      throw new Error('No se pudieron encontrar los campos del formulario. Revisa debug-login-page.png');
    }

    console.log('✅ Campos encontrados, llenando formulario...');

    // Esperar a que los campos sean interactivos
    await page.waitForTimeout(300);
    
    // Hacer scroll a los campos para asegurar que sean visibles
    await page.evaluate((input) => {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, rutInput);
    await page.waitForTimeout(200);

    // Llenar RUT usando múltiples métodos
    try {
      // Método 1: Focus y type
      await rutInput.focus();
      await page.waitForTimeout(100);
      await page.keyboard.down('Control');
      await page.keyboard.press('KeyA');
      await page.keyboard.up('Control');
      await page.waitForTimeout(50);
      await page.keyboard.type(rutLimpio, { delay: 50 });
      console.log('✅ RUT llenado con método keyboard');
    } catch (e) {
      try {
        // Método 2: Evaluate directo
        await page.evaluate((input, value) => {
          (input as HTMLInputElement).value = value;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }, rutInput, rutLimpio);
        console.log('✅ RUT llenado con método evaluate');
      } catch (e2) {
        throw new Error(`No se pudo llenar el campo RUT: ${e.message}`);
      }
    }

    await page.waitForTimeout(200);

    // Hacer scroll al campo de contraseña
    await page.evaluate((input) => {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, passwordInput);
    await page.waitForTimeout(200);

    // Llenar contraseña usando múltiples métodos
    try {
      // Método 1: Focus y type
      await passwordInput.focus();
      await page.waitForTimeout(100);
      await page.keyboard.down('Control');
      await page.keyboard.press('KeyA');
      await page.keyboard.up('Control');
      await page.waitForTimeout(50);
      await page.keyboard.type(claveTributaria, { delay: 50 });
      console.log('✅ Contraseña llenada con método keyboard');
    } catch (e) {
      try {
        // Método 2: Evaluate directo
        await page.evaluate((input, value) => {
          (input as HTMLInputElement).value = value;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }, passwordInput, claveTributaria);
        console.log('✅ Contraseña llenada con método evaluate');
      } catch (e2) {
        throw new Error(`No se pudo llenar el campo contraseña: ${e.message}`);
      }
    }

    console.log('📝 Formulario llenado, buscando botón de envío...');

    // Esperar un momento para que el formulario se procese
    await page.waitForTimeout(500);

    // Buscar el botón de ingreso usando múltiples estrategias
    let submitButton = null;
    const buttonSelectors = [
      'button[type="submit"]',
      'input[type="submit"]',
      'button:contains("INGRESAR")',
      'button:contains("Ingresar")',
      'input[value*="INGRESAR" i]',
      'input[value*="Ingresar" i]',
      'button.btn',
      'input.btn',
      '[class*="btn"]',
      '[class*="button"]',
    ];

    for (const selector of buttonSelectors) {
      try {
        submitButton = await page.$(selector);
        if (submitButton) {
          console.log(`✅ Botón encontrado con selector: ${selector}`);
          break;
        }
      } catch (e) {
        // Continuar con el siguiente selector
      }
    }

    // Si no encontramos con selectores, buscar por texto
    if (!submitButton) {
      console.log('🔍 Buscando botón por texto...');
      const buttons = await page.$$('button, input[type="submit"], input[type="button"]');
      for (const button of buttons) {
        try {
          const text = await page.evaluate(el => {
            return el.textContent?.trim() || el.value?.trim() || el.innerText?.trim() || '';
          }, button);
          
          const upperText = text.toUpperCase();
          if (upperText.includes('INGRESAR') || upperText.includes('ENTRAR') || upperText.includes('LOGIN')) {
            console.log(`✅ Botón encontrado por texto: "${text}"`);
            submitButton = button;
            break;
          }
        } catch (e) {
          // Continuar con el siguiente botón
        }
      }
    }

    if (!submitButton) {
      // Tomar screenshot para debugging
      if (process.env.DEBUG === 'true') {
        await page.screenshot({ path: 'debug-no-button.png', fullPage: true });
        console.log('📸 Screenshot guardado: debug-no-button.png');
      }
      throw new Error('No se encontró el botón de ingreso. Revisa debug-no-button.png');
    }

    // Esperar a que el botón sea visible y clickeable
    await page.waitForTimeout(300);
    
    // Intentar hacer scroll al botón primero
    await page.evaluate((button) => {
      button.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, submitButton);

    // Esperar a que sea clickeable
    await page.waitForTimeout(200);

    // Intentar hacer clic usando diferentes métodos
    try {
      // Método 1: Click directo
      if (submitButton && 'click' in submitButton) {
        await (submitButton as any).click({ delay: 100 });
        console.log('✅ Click realizado con método directo');
      } else {
        throw new Error('submitButton no tiene método click');
      }
    } catch (e) {
      try {
        // Método 2: Click usando evaluate
        await page.evaluate((button) => {
          (button as HTMLElement).click();
        }, submitButton);
        console.log('✅ Click realizado con evaluate');
      } catch (e2) {
        try {
          // Método 3: Submit del formulario
          await page.evaluate(() => {
            const form = document.querySelector('form');
            if (form) {
              form.submit();
            }
          });
          console.log('✅ Formulario enviado con submit()');
        } catch (e3) {
          throw new Error(`No se pudo hacer clic en el botón: ${e.message}`);
        }
      }
    }

    console.log('🔄 Esperando respuesta del servidor...');

    // Esperar a que la navegación ocurra
    await page.waitForNavigation({
      waitUntil: 'networkidle2',
      timeout: 15000,
    }).catch(() => {
      console.log('⚠️ Timeout en waitForNavigation, continuando...');
    });

    // Verificar si el login fue exitoso
    const currentUrl = page.url();
    const pageContent = await page.content();

    console.log('📍 URL actual:', currentUrl);
    console.log('📄 Tamaño del contenido:', pageContent.length);

    // El SII redirige a diferentes URLs según el resultado
    const loginExitoso = 
      currentUrl.includes('misiir.sii.cl') ||
      currentUrl.includes('siihome') ||
      (!currentUrl.includes('InicioAutenticacion') && 
       !pageContent.includes('RUT') && 
       !pageContent.includes('Clave Tributaria') &&
       !pageContent.includes('Identificación de Contribuyentes'));

    if (loginExitoso) {
      console.log('✅ Login exitoso!');

      // Intentar extraer información del usuario
      let userInfo: any = {};
      
      // Esperar a que la página cargue completamente
      await page.waitForTimeout(1500);
      
      try {
        console.log('🔍 Extrayendo información del usuario...');
        
        // Obtener todo el texto de la página para análisis
        const pageText = await page.evaluate(() => document.body.innerText || document.body.textContent || '');
        console.log('📄 Primeros 500 caracteres de la página:', pageText.substring(0, 500));
        
        // PRIMERO: Buscar con patrones de texto (más confiable para el SII)
        console.log('🔍 Buscando nombre con patrones de texto (prioridad)...');
        
        // Buscar específicamente "Nombre o razón social:" seguido del nombre
        // El patrón debe manejar saltos de línea y espacios
        const nombreRazonPattern = /Nombre\s+o\s+razón\s+social:?\s*[\n\r]+\s*([A-ZÁÉÍÓÚÑ][^\n\r]{3,80})/i;
        let matchNombre = pageText.match(nombreRazonPattern);
        
        // Si no encuentra con salto de línea, intentar sin salto
        if (!matchNombre) {
          const nombreRazonPattern2 = /Nombre\s+o\s+razón\s+social:?\s+([A-ZÁÉÍÓÚÑ][^\n\r]{3,80})/i;
          matchNombre = pageText.match(nombreRazonPattern2);
        }
        
        if (matchNombre && matchNombre[1]) {
          const nombreCandidato = matchNombre[1].trim();
          // Limpiar el nombre (quitar espacios extra, saltos de línea, etc.)
          const nombreLimpio = nombreCandidato.replace(/\s+/g, ' ').trim();
          if (nombreLimpio.length > 3 && nombreLimpio.length < 100) {
            userInfo.nombre = nombreLimpio;
            console.log(`✅ Nombre encontrado con patrón "Nombre o razón social": "${userInfo.nombre}"`);
          } else {
            console.log(`⚠️ Nombre candidato descartado (longitud inválida): "${nombreLimpio}"`);
          }
        } else {
          console.log('⚠️ No se encontró nombre con el patrón "Nombre o razón social"');
        }
        
        // Si no encontramos con el patrón principal, intentar selectores
        if (!userInfo.nombre) {
          console.log('🔍 Buscando nombre con selectores DOM...');
          // Intentar múltiples estrategias para encontrar el nombre
          const nombreSelectors = [
            '.nombre-usuario',
            '.user-name',
            '[class*="nombre"]',
            '[id*="nombre"]',
            '[class*="usuario"]',
            '[id*="usuario"]',
            'h1',
            'h2',
            'h3',
            'strong',
            'b',
            'td',
            'span',
          ];

          for (const selector of nombreSelectors) {
            try {
              const elements = await page.$$(selector);
              console.log(`🔍 Buscando con selector "${selector}": ${elements.length} elementos encontrados`);
              
              for (const element of elements) {
                const text = await page.evaluate(el => el.textContent?.trim(), element);
                if (text && text.length > 3 && text.length < 100 && !text.includes('http') && !text.includes('www')) {
                  // Verificar que parezca un nombre (contiene letras, no solo números, no es solo símbolos)
                  // Y que no contenga código JavaScript o texto no deseado
                  if (/[a-zA-ZÁÉÍÓÚÑáéíóúñ]/.test(text) && 
                      !text.match(/^\d+$/) && 
                      !text.match(/^[^\w\s]+$/) &&
                      !text.includes('imprimeRut') &&
                      !text.includes('Ultima visita') &&
                      !text.includes('javascript:') &&
                      text.length > 3 && text.length < 100) {
                    // Limpiar el texto
                    const textLimpio = text.replace(/\s+/g, ' ').trim();
                    if (textLimpio.length >= 3) {
                      userInfo.nombre = textLimpio;
                      console.log(`✅ Nombre encontrado con selector "${selector}": "${userInfo.nombre}"`);
                      break;
                    }
                  }
                }
              }
              if (userInfo.nombre) break;
            } catch (e) {
              // Continuar con el siguiente selector
            }
          }
        }

        // Si aún no encontramos, buscar otros patrones comunes
        if (!userInfo.nombre) {
          try {
            console.log('🔍 Buscando nombre con patrones alternativos...');
            const namePatterns = [
              /Bienvenido[,\s]+([A-ZÁÉÍÓÚÑ][^\n\r]{3,80})/i,
              /Usuario[:\s]+([A-ZÁÉÍÓÚÑ][^\n\r]{3,80})/i,
              /Contribuyente[:\s]+([A-ZÁÉÍÓÚÑ][^\n\r]{3,80})/i,
              /Razón\s+Social:?\s*\n?\s*([A-ZÁÉÍÓÚÑ][^\n\r]{3,80})/i,
            ];
            
            for (const pattern of namePatterns) {
              const match = pageText.match(pattern);
              if (match && match[1]) {
                const nombreCandidato = match[1].trim().replace(/\s+/g, ' ');
                // Verificar que no sea muy largo y parezca un nombre
                if (nombreCandidato.length > 3 && nombreCandidato.length < 100 && 
                    !nombreCandidato.includes('imprimeRut') &&
                    !nombreCandidato.includes('Ultima visita')) {
                  userInfo.nombre = nombreCandidato;
                  console.log(`✅ Nombre encontrado con patrón alternativo: "${userInfo.nombre}"`);
                  break;
                }
              }
            }
          } catch (e) {
            console.log('⚠️ No se pudo buscar nombre con patrones alternativos:', e);
          }
        }
        
        // Limpiar el nombre si contiene texto no deseado
        if (userInfo.nombre) {
          // Remover código JavaScript y texto no deseado
          userInfo.nombre = userInfo.nombre
            .replace(/imprimeRutEncabezado\(\);?/gi, '')
            .replace(/Rut:\s*\d+[-\dkK]?/gi, '')
            .replace(/Ultima\s+visita[^\n]*/gi, '')
            .replace(/\s+/g, ' ')
            .trim();
          
          // Si después de limpiar queda muy corto o vacío, descartarlo
          if (userInfo.nombre.length < 3) {
            userInfo.nombre = undefined;
            console.log('⚠️ Nombre descartado después de limpieza (muy corto)');
          } else {
            console.log(`✅ Nombre limpio: "${userInfo.nombre}"`);
          }
        }
        
        if (!userInfo.nombre) {
          console.log('⚠️ No se pudo extraer el nombre del usuario');
        }

        // Intentar extraer RUT del usuario desde la página
        try {
          const rutPattern = /RUT:?\s*\n?\s*(\d{1,2}\.?\d{3}\.?\d{3}-?[\dkK])/i;
          const matchRut = pageText.match(rutPattern);
          if (matchRut && matchRut[1]) {
            userInfo.rutCompleto = matchRut[1].trim();
            console.log(`✅ RUT encontrado: "${userInfo.rutCompleto}"`);
          } else {
            // Fallback: buscar cualquier RUT en el texto
            const rutPatternFallback = /(\d{1,2}\.?\d{3}\.?\d{3}-?[\dkK])/g;
            const rutMatches = pageText.match(rutPatternFallback);
            if (rutMatches && rutMatches.length > 0) {
              userInfo.rutCompleto = rutMatches[0];
              console.log(`✅ RUT encontrado (fallback): "${userInfo.rutCompleto}"`);
            }
          }
        } catch (e) {
          console.log('⚠️ No se pudo extraer RUT de la página');
        }

        // Intentar extraer domicilio
        try {
          const domicilioPattern = /Domicilio:?\s*\n?\s*([^\n\r]{5,150})/i;
          const matchDomicilio = pageText.match(domicilioPattern);
          if (matchDomicilio && matchDomicilio[1]) {
            userInfo.domicilio = matchDomicilio[1].trim().replace(/\s+/g, ' ');
            console.log(`✅ Domicilio encontrado: "${userInfo.domicilio}"`);
          }
        } catch (e) {
          console.log('⚠️ No se pudo extraer domicilio de la página');
        }

        // Intentar extraer correo electrónico
        try {
          const correoPattern = /Correo\s+electrónico:?\s*\n?\s*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i;
          const matchCorreo = pageText.match(correoPattern);
          if (matchCorreo && matchCorreo[1]) {
            userInfo.correo = matchCorreo[1].trim();
            console.log(`✅ Correo encontrado: "${userInfo.correo}"`);
          }
        } catch (e) {
          console.log('⚠️ No se pudo extraer correo de la página');
        }

      } catch (e) {
        console.log('⚠️ Error al extraer información del usuario:', e);
      }

      // Obtener cookies de sesión
      const cookies = await page.cookies();
      const sessionCookie = cookies.find(c => 
        c.name.includes('session') || 
        c.name.includes('JSESSIONID') ||
        c.name.includes('SII') ||
        c.name.includes('sii')
      );

      const response: SIIConnectionResponse = {
        success: true,
        message: 'Conexión exitosa con el SII',
        data: {
          authenticated: true,
          sessionId: sessionCookie?.value || 'session-active',
          userInfo: {
            rut: rutLimpio,
            rutCompleto: userInfo.rutCompleto || rutLimpio,
            nombre: userInfo.nombre || undefined,
            domicilio: userInfo.domicilio || undefined,
            correo: userInfo.correo || undefined,
          },
        },
      };

      console.log('📊 Información extraída:', {
        rut: rutLimpio,
        nombre: userInfo.nombre || 'No encontrado',
        rutCompleto: userInfo.rutCompleto || 'No encontrado',
        domicilio: userInfo.domicilio || 'No encontrado',
        correo: userInfo.correo || 'No encontrado',
      });

      await browser.close();
      return response;
    } else {
      // Verificar si hay mensaje de error
      let errorMessage = 'Credenciales inválidas';
      try {
        const errorSelectors = [
          '.error',
          '.mensaje-error',
          '[class*="error"]',
          '[id*="error"]',
          '.alert',
          '.warning',
        ];

        for (const selector of errorSelectors) {
          try {
            const errorElement = await page.$(selector);
            if (errorElement) {
              const errorText = await page.evaluate(el => el.textContent?.trim(), errorElement);
              if (errorText && errorText.length > 0) {
                errorMessage = errorText;
                break;
              }
            }
          } catch (e) {
            // Continuar
          }
        }
      } catch (e) {
        console.log('⚠️ No se pudo extraer mensaje de error:', e);
      }

      // Screenshot de error para debugging
      if (process.env.DEBUG === 'true') {
        await page.screenshot({ path: 'debug-error-page.png' });
        console.log('📸 Screenshot de error guardado: debug-error-page.png');
      }

      await browser.close();
      return {
        success: false,
        message: 'Error en la autenticación',
        error: errorMessage,
      };
    }
  } catch (error: any) {
    console.error('❌ Error en conexión SII:', error);
    
    if (browser) {
      await browser.close();
    }

    return {
      success: false,
      message: 'Error al conectar con el SII',
      error: error.message || 'Error desconocido',
    };
  }
}

// Función helper para obtener la ruta de Chrome según el OS
export function getChromePath(): string | undefined {
  const platform = process.platform;
  
  if (platform === 'win32') {
    const possiblePaths = [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      (process.env.LOCALAPPDATA || '') + '\\Google\\Chrome\\Application\\chrome.exe',
    ];
    
    for (const path of possiblePaths) {
      try {
        if (fs.existsSync(path)) {
          return path;
        }
      } catch (e) {
        // Continuar con el siguiente path
      }
    }
  } else if (platform === 'darwin') {
    return '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  } else if (platform === 'linux') {
    // Intentar encontrar Chrome o Chromium
    const chromePaths = ['/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium'];
    for (const path of chromePaths) {
      if (fs.existsSync(path)) {
        return path;
      }
    }
    return chromePaths[0]; // Devolver el primero como fallback
  }
  
  return undefined;
}

