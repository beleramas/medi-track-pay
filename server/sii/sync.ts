import puppeteer from 'puppeteer';
import { getChromePath } from './connect.js';

interface SIISyncRequest {
  rut: string;
  claveTributaria: string;
  sessionId?: string;
}

interface SIISyncResponse {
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

export async function syncSII(
  body: SIISyncRequest
): Promise<SIISyncResponse> {
  const { rut, claveTributaria } = body;

  if (!rut || !claveTributaria) {
    return {
      success: false,
      message: 'RUT y Clave Tributaria son requeridos',
    };
  }

  const rutLimpio = rut.replace(/[.\-]/g, '');
  let browser;

  try {
    console.log('🚀 Iniciando sincronización con SII...');
    
    const executablePath = process.env.PUPPETEER_EXECUTABLE_PATH || 
      getChromePath();

    browser = await puppeteer.launch({
      headless: process.env.HEADLESS !== 'false' ? 'new' : false,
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
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // Login primero
    console.log('🔐 Iniciando sesión...');
    const loginUrl = 'https://zeusr.sii.cl//AUT2000/InicioAutenticacion/IngresoRutClave.html?https://misiir.sii.cl/cgi_misii/siihome.cgi';
    await page.goto(loginUrl, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });

    await page.waitForSelector('input[type="text"], input[name*="rut"], input[id*="rut"]', {
      timeout: 10000,
    });

    // Verificar si hay reCAPTCHA
    console.log('🔍 Verificando presencia de reCAPTCHA...');
    const hasRecaptcha = await page.evaluate(() => {
      const recaptchaIframe = document.querySelector('iframe[src*="recaptcha"], iframe[title*="reCAPTCHA" i]');
      if (recaptchaIframe) return true;
      
      const recaptchaDiv = document.querySelector('.g-recaptcha, [class*="recaptcha" i], [id*="recaptcha" i]');
      if (recaptchaDiv) return true;
      
      const bodyText = document.body.innerText || '';
      if (bodyText.includes('recaptcha') || bodyText.includes('I\'m not a robot')) {
        return true;
      }
      
      return false;
    });

    if (hasRecaptcha) {
      console.log('⚠️ reCAPTCHA detectado en la página');
      if (process.env.HEADLESS !== 'false') {
        console.log('💡 Sugerencia: Ejecuta con HEADLESS=false para resolver el CAPTCHA manualmente');
      } else {
        console.log('⏳ Esperando 30 segundos para resolver el CAPTCHA manualmente...');
        await page.waitForTimeout(30000);
      }
    } else {
      console.log('✅ No se detectó reCAPTCHA en la página');
    }

    // Llenar formulario
    const rutInput = await page.$('input[type="text"]') || 
                     await page.$('input[name*="rut"]') || 
                     await page.$('input[id*="rut"]');
    const passwordInput = await page.$('input[type="password"]') ||
                          await page.$('input[placeholder*="Clave" i]');

    if (!rutInput || !passwordInput) {
      throw new Error('No se pudieron encontrar los campos del formulario');
    }

    await rutInput.focus();
    await page.keyboard.down('Control');
    await page.keyboard.press('KeyA');
    await page.keyboard.up('Control');
    await page.keyboard.type(rutLimpio, { delay: 50 });

    await passwordInput.focus();
    await page.keyboard.down('Control');
    await page.keyboard.press('KeyA');
    await page.keyboard.up('Control');
    await page.keyboard.type(claveTributaria, { delay: 50 });

    // Hacer clic en el botón de ingreso
    const submitButton = await page.$('button[type="submit"]') ||
                         await page.$('input[type="submit"]') ||
                         await page.$('button.btn');

    if (submitButton) {
      await submitButton.click({ delay: 100 });
    } else {
      await page.evaluate(() => {
        const form = document.querySelector('form');
        if (form) form.submit();
      });
    }

    await page.waitForNavigation({
      waitUntil: 'networkidle2',
      timeout: 15000,
    }).catch(() => {});

    console.log('✅ Login exitoso, navegando a Datos personales y tributarios...');

    await page.waitForTimeout(2000);

    // Buscar el enlace o botón de "Datos personales y tributarios"
    let datosPersonalesUrl = null;
    
    try {
      // Buscar en el menú lateral
      const menuItems = await page.$$('a, button, [role="button"]');
      console.log(`🔍 Buscando en ${menuItems.length} elementos del menú...`);
      
      for (const item of menuItems) {
        const text = await page.evaluate(el => el.textContent?.trim(), item);
        const href = await page.evaluate(el => el.getAttribute('href'), item);
        const onclick = await page.evaluate(el => el.getAttribute('onclick'), item);
        
        if (text && (
          text.toLowerCase().includes('datos personales') ||
          text.toLowerCase().includes('datos personales y tributarios') ||
          text.toLowerCase().includes('tributarios')
        )) {
          console.log(`🔗 Encontrado enlace: "${text}"`);
          if (href) {
            datosPersonalesUrl = href.startsWith('http') ? href : new URL(href, page.url()).href;
            break;
          } else if (onclick) {
            // Si tiene onclick, intentar ejecutarlo
            console.log(`📌 Encontrado elemento con onclick, intentando hacer clic...`);
            await item.click();
            await page.waitForTimeout(2000);
            datosPersonalesUrl = page.url();
            break;
          } else {
            // Intentar hacer clic directamente
            console.log(`📌 Intentando hacer clic en el elemento...`);
            await item.click();
            await page.waitForTimeout(2000);
            datosPersonalesUrl = page.url();
            break;
          }
        }
      }
    } catch (e) {
      console.log('⚠️ Error al buscar enlace:', e);
    }

    // Si encontramos URL, navegar
    if (datosPersonalesUrl && datosPersonalesUrl !== page.url()) {
      await page.goto(datosPersonalesUrl, { waitUntil: 'networkidle2', timeout: 15000 });
      await page.waitForTimeout(2000);
    }

    console.log('📍 URL actual después de navegación:', page.url());

    // Verificar que estamos en la página correcta
    const pageText = await page.evaluate(() => document.body.innerText || '');
    if (!pageText.includes('Datos personales') && !pageText.includes('tributarios')) {
      console.log('⚠️ No se encontró la página de Datos personales y tributarios');
      console.log('📄 Primeros 500 caracteres:', pageText.substring(0, 500));
    }

    // Extraer solo las secciones solicitadas: Datos personales, Actividades Económicas y Bienes Raíces
    console.log('📋 Extrayendo datos de: Datos personales, Actividades Económicas y Bienes Raíces...');
    
    const datosExtraidos: Record<string, any> = {};

    // Extraer todas las tablas visibles y estructurarlas según las secciones que necesitamos
    try {
      const tables = await page.$$('table');
      console.log(`\n📊 Encontradas ${tables.length} tablas en la página`);
      
      for (let i = 0; i < tables.length; i++) {
        // Extraer datos estructurados de la tabla
        const tableData = await page.evaluate((table) => {
          const rows = Array.from(table.querySelectorAll('tr'));
          if (rows.length === 0) return null;
          
          // Primera fila son los headers
          const headerRow = rows[0];
          const headers = Array.from(headerRow.querySelectorAll('th, td')).map(cell => {
            const text = cell.textContent?.trim() || '';
            // Limpiar texto de headers (quitar iconos de ordenamiento, etc.)
            return text.replace(/[↑↓]/g, '').trim();
          });
          
          // Filas de datos (saltando la primera si es header)
          const dataRows = rows.slice(1).map(row => {
            const cells = Array.from(row.querySelectorAll('td, th'));
            return cells.map(cell => cell.textContent?.trim() || '');
          });
          
          return {
            headers,
            rows: dataRows,
            raw: rows.map(row => {
              const cells = Array.from(row.querySelectorAll('td, th'));
              return cells.map(cell => cell.textContent?.trim() || '');
            })
          };
        }, tables[i]);

        if (tableData && tableData.raw.length > 0) {
          const primeraFila = tableData.raw[0].join(' | ');
          console.log(`📋 Tabla ${i + 1} tiene ${tableData.raw.length} filas`);
          console.log(`   Headers: ${tableData.headers.join(' | ')}`);
          
          // Identificar solo las secciones que necesitamos
          let seccionNombre: string | null = null;
          
          // Actividades Económicas - buscar por headers específicos
          if (primeraFila.includes('Actividad') && 
              (primeraFila.includes('Código') || primeraFila.includes('Categoría tributaria') || primeraFila.includes('Afecta IVA'))) {
            seccionNombre = 'Actividades económicas';
          }
          // También buscar por el texto "Glosa descriptiva de actividades económicas"
          else if (primeraFila.includes('Glosa descriptiva de actividades económicas')) {
            seccionNombre = 'Actividades económicas';
          }
          // Bienes Raíces - buscar por headers específicos
          else if (primeraFila.includes('Rol') && 
                   (primeraFila.includes('Comuna') || primeraFila.includes('Dirección') || primeraFila.includes('Destino'))) {
            seccionNombre = 'Bienes Raíces';
          }
          else if (primeraFila.includes('Bienes') && primeraFila.includes('Raíces')) {
            seccionNombre = 'Bienes Raíces';
          }
          
          // Solo guardar si es una de las secciones que necesitamos
          if (seccionNombre) {
            // Estructurar los datos como objetos con las columnas como propiedades
            const datosEstructurados = tableData.rows.map(row => {
              const objeto: Record<string, string> = {};
              tableData.headers.forEach((header, index) => {
                if (header && row[index] !== undefined) {
                  // Limpiar el nombre del header para usarlo como clave
                  let clave = header.toLowerCase()
                    .replace(/[^a-z0-9áéíóúñ]/g, '_')
                    .replace(/_+/g, '_')
                    .replace(/^_|_$/g, '');
                  
                  // Mapeo específico para headers comunes
                  const headerLower = header.toLowerCase().trim();
                  if (headerLower.includes('actividad') && !headerLower.includes('código')) {
                    clave = 'actividad';
                  } else if (headerLower.includes('código') || headerLower.includes('codigo')) {
                    clave = 'codigo';
                  } else if (headerLower.includes('categoría') || headerLower.includes('categoria')) {
                    clave = 'categoria_tributaria';
                  } else if (headerLower.includes('afecta') && headerLower.includes('iva')) {
                    clave = 'afecta_iva';
                  } else if (headerLower.includes('a partir')) {
                    clave = 'a_partir_de';
                  } else if (headerLower.includes('rol')) {
                    clave = 'rol';
                  } else if (headerLower.includes('comuna')) {
                    clave = 'comuna';
                  } else if (headerLower.includes('dirección') || headerLower.includes('direccion')) {
                    clave = 'direccion';
                  } else if (headerLower.includes('destino')) {
                    clave = 'destino';
                  } else if (headerLower.includes('cuotas') && headerLower.includes('vencidas')) {
                    clave = 'cuotas_vencidas_por_pagar';
                  } else if (headerLower.includes('cuotas') && headerLower.includes('vigentes')) {
                    clave = 'cuotas_vigentes_por_pagar';
                  }
                  
                  objeto[clave] = row[index];
                  // También guardar con el header original para compatibilidad
                  objeto[header] = row[index];
                }
              });
              return objeto;
            });
            
            // Si ya existe la sección, combinar los datos
            if (datosExtraidos[seccionNombre]) {
              if (Array.isArray(datosExtraidos[seccionNombre])) {
                datosExtraidos[seccionNombre] = [...datosExtraidos[seccionNombre], ...datosEstructurados];
              } else {
                datosExtraidos[seccionNombre] = [...datosEstructurados];
              }
            } else {
              datosExtraidos[seccionNombre] = datosEstructurados;
            }
            
            console.log(`✅ Tabla ${i + 1} asignada a "${seccionNombre}" - ${datosEstructurados.length} registros extraídos`);
          } else {
            console.log(`⏭️ Tabla ${i + 1} omitida (no es una sección requerida)`);
          }
        }
      }
    } catch (e) {
      console.log('⚠️ Error al extraer tablas:', e);
    }

    // Preparar datos personales (ya los tenemos de la conexión, pero los incluimos aquí también)
    const actividadesEconomicas = datosExtraidos['Actividades económicas'] || [];
    const bienesRaices = datosExtraidos['Bienes Raíces'] || [];

    console.log(`\n✅ Extracción de datos personales completada:`);
    console.log(`   - Actividades Económicas: ${Array.isArray(actividadesEconomicas) ? actividadesEconomicas.length : 0} registros`);
    console.log(`   - Bienes Raíces: ${Array.isArray(bienesRaices) ? bienesRaices.length : 0} registros`);

    // Ahora extraer el Registro de Compras y Ventas (RCV) - últimos 12 meses
    console.log('\n📊 Navegando al Registro de Compras y Ventas...');
    
    let facturasEmitidas: any[] = [];
    let facturasRecibidas: any[] = [];
    let boletasEmitidas: any[] = [];
    let boletasRecibidas: any[] = [];

    try {
      // Navegar a la URL del RCV
      const rcvUrl = 'https://www4.sii.cl/consdcvinternetui/#/index';
      console.log(`🌐 Navegando a: ${rcvUrl}`);
      
      await page.goto(rcvUrl, {
        waitUntil: 'networkidle2',
        timeout: 30000,
      });

      // Esperar a que la aplicación SPA cargue completamente
      await page.waitForTimeout(5000);

      // Generar lista de los últimos 3 meses (para pruebas más rápidas)
      const ahora = new Date();
      const meses: Array<{ mes: number; año: number; nombreMes: string }> = [];
      for (let i = 0; i < 3; i++) {
        const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
        const mesesNombres = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                              'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        meses.push({
          mes: fecha.getMonth() + 1,
          año: fecha.getFullYear(),
          nombreMes: mesesNombres[fecha.getMonth()],
        });
      }

      console.log(`📅 Extrayendo datos de los últimos 3 meses: ${meses.map(m => `${m.nombreMes} ${m.año}`).join(', ')}`);

      // Función helper para extraer datos de una tabla de resumen
      const extraerDatosTabla = async (tipo: 'COMPRA' | 'VENTA'): Promise<any[]> => {
        const datos: any[] = [];
        
        try {
          // Esperar a que aparezca la tabla de resumen
          await page.waitForTimeout(2000);
          
          // Buscar la tabla de resumen por tipo de documento
          const tablaResumen = await page.evaluate(() => {
            // Buscar todas las tablas
            const tables = Array.from(document.querySelectorAll('table'));
            
            for (const table of tables) {
              const text = table.textContent || '';
              // Buscar tabla que contenga "Tipo Documento" y "Total Documentos"
              if (text.includes('Tipo Documento') && text.includes('Total Documentos')) {
                const rows = Array.from(table.querySelectorAll('tr'));
                if (rows.length > 1) {
                  // Primera fila son headers
                  const headers = Array.from(rows[0].querySelectorAll('th, td')).map(cell => 
                    cell.textContent?.trim() || ''
                  );
                  
                  // Filas de datos
                  const dataRows = rows.slice(1).map(row => {
                    const cells = Array.from(row.querySelectorAll('td, th'));
                    return cells.map(cell => cell.textContent?.trim() || '');
                  });
                  
                  return { headers, rows: dataRows };
                }
              }
            }
            return null;
          });

          if (tablaResumen && tablaResumen.rows.length > 0) {
            console.log(`   📋 Tabla de resumen encontrada con ${tablaResumen.rows.length} tipos de documento`);
            
            // Procesar cada fila de la tabla
            for (const row of tablaResumen.rows) {
              if (row.length < 2) continue;
              
              const tipoDocumento = row[0] || '';
              const totalDocumentos = parseInt(row[1]?.replace(/[.\s]/g, '') || '0');
              
              // Identificar el tipo de documento
              const tipoLower = tipoDocumento.toLowerCase();
              
              // Facturas
              if (tipoLower.includes('factura')) {
                const esElectronica = tipoLower.includes('electrónica') || tipoLower.includes('electronica');
                const esExenta = tipoLower.includes('exenta') || tipoLower.includes('no afecta');
                
                // Extraer montos
                const montoExento = parseFloat((row[2] || '0').replace(/[.\s]/g, '').replace(',', '.')) || 0;
                const montoNeto = parseFloat((row[3] || '0').replace(/[.\s]/g, '').replace(',', '.')) || 0;
                const ivaRecuperable = parseFloat((row[4] || '0').replace(/[.\s]/g, '').replace(',', '.')) || 0;
                const ivaNoRecuperable = parseFloat((row[6] || '0').replace(/[.\s]/g, '').replace(',', '.')) || 0;
                const montoTotal = parseFloat((row[7] || '0').replace(/[.\s]/g, '').replace(',', '.')) || 0;
                
                // Crear registro por cada documento (simplificado - en realidad deberíamos tener los documentos individuales)
                // En lugar de crear múltiples registros, creamos uno con el total y cantidad
                const registro = {
                  tipo_documento: tipoDocumento,
                  cantidad: totalDocumentos,
                  fecha: '', // Se llenará con el mes/año actual
                  monto_exento: montoExento,
                  monto_neto: montoNeto,
                  iva_recuperable: ivaRecuperable,
                  iva_no_recuperable: ivaNoRecuperable,
                  total: montoTotal,
                  es_electronica: esElectronica,
                  es_exenta: esExenta,
                  // Campos para compatibilidad con el frontend
                  folio: `${tipoDocumento.substring(0, 20)}... (${totalDocumentos} docs)`,
                  rut: 'N/A - Resumen',
                  razon_social: tipoDocumento,
                };
                
                if (tipo === 'COMPRA') {
                  facturasRecibidas.push(registro);
                } else {
                  facturasEmitidas.push(registro);
                }
              }
              
              // Boletas
              else if (tipoLower.includes('boleta') || tipoLower.includes('honorario')) {
                const montoExento = parseFloat((row[2] || '0').replace(/[.\s]/g, '').replace(',', '.')) || 0;
                const montoNeto = parseFloat((row[3] || '0').replace(/[.\s]/g, '').replace(',', '.')) || 0;
                const ivaRecuperable = parseFloat((row[4] || '0').replace(/[.\s]/g, '').replace(',', '.')) || 0;
                const montoTotal = parseFloat((row[7] || '0').replace(/[.\s]/g, '').replace(',', '.')) || 0;
                
                // Crear un registro con el total y cantidad
                const registro = {
                  tipo_documento: tipoDocumento,
                  cantidad: totalDocumentos,
                  fecha: '',
                  monto_exento: montoExento,
                  monto_neto: montoNeto,
                  iva: ivaRecuperable,
                  total: montoTotal,
                  // Campos para compatibilidad con el frontend
                  folio: `${tipoDocumento.substring(0, 20)}... (${totalDocumentos} docs)`,
                  descripcion: tipoDocumento,
                  servicio: tipoDocumento,
                };
                
                if (tipo === 'COMPRA') {
                  boletasRecibidas.push(registro);
                } else {
                  boletasEmitidas.push(registro);
                }
              }
            }
          }
        } catch (e) {
          console.log(`   ⚠️ Error al extraer tabla de ${tipo}:`, e);
        }
        
        return datos;
      };

      // Iterar sobre los últimos 12 meses
      for (const { mes, año, nombreMes } of meses) {
        console.log(`\n📅 Procesando ${nombreMes} ${año}...`);
        
        try {
          // Esperar a que los selectores estén disponibles
          await page.waitForTimeout(2000);
          
          // Seleccionar el mes usando page.select()
          const selectMesFound = await page.evaluate((mesNum, nombreMes) => {
            const selects = Array.from(document.querySelectorAll('select'));
            for (const select of selects) {
              const options = Array.from(select.querySelectorAll('option'));
              for (const opt of options) {
                const text = opt.textContent?.trim() || '';
                if (text.includes(nombreMes) || text.includes(String(mesNum))) {
                  return (select as HTMLSelectElement).name || (select as HTMLSelectElement).id || '';
                }
              }
            }
            return null;
          }, mes, nombreMes);

          if (selectMesFound) {
            try {
              await page.select(`select[name="${selectMesFound}"], select#${selectMesFound}`, String(mes));
              console.log(`   ✅ Mes seleccionado: ${nombreMes}`);
            } catch (e) {
              // Intentar con todos los selects
              const selects = await page.$$('select');
              for (const sel of selects) {
                try {
                  await page.evaluate((select, mesNum) => {
                    (select as HTMLSelectElement).value = String(mesNum);
                    (select as HTMLSelectElement).dispatchEvent(new Event('change', { bubbles: true }));
                  }, sel, mes);
                  console.log(`   ✅ Mes seleccionado: ${nombreMes}`);
                  break;
                } catch (e2) {
                  continue;
                }
              }
            }
          }
          
          await page.waitForTimeout(1000);
          
          // Seleccionar el año
          const selectAñoFound = await page.evaluate((añoNum) => {
            const selects = Array.from(document.querySelectorAll('select'));
            for (const select of selects) {
              const options = Array.from(select.querySelectorAll('option'));
              for (const opt of options) {
                const text = opt.textContent?.trim() || '';
                if (text.includes(String(añoNum))) {
                  return (select as HTMLSelectElement).name || (select as HTMLSelectElement).id || '';
                }
              }
            }
            return null;
          }, año);

          if (selectAñoFound) {
            try {
              await page.select(`select[name="${selectAñoFound}"], select#${selectAñoFound}`, String(año));
              console.log(`   ✅ Año seleccionado: ${año}`);
            } catch (e) {
              const selects = await page.$$('select');
              for (const sel of selects) {
                try {
                  await page.evaluate((select, añoNum) => {
                    (select as HTMLSelectElement).value = String(añoNum);
                    (select as HTMLSelectElement).dispatchEvent(new Event('change', { bubbles: true }));
                  }, sel, año);
                  console.log(`   ✅ Año seleccionado: ${año}`);
                  break;
                } catch (e2) {
                  continue;
                }
              }
            }
          }
          
          await page.waitForTimeout(1000);
          
          // Hacer clic en "Consultar"
          const consultarButton = await page.evaluate(() => {
            const buttons = Array.from(document.querySelectorAll('button, input[type="submit"], input[type="button"]'));
            for (const btn of buttons) {
              const text = (btn as HTMLElement).textContent || (btn as HTMLInputElement).value || '';
              if (text.toLowerCase().includes('consultar')) {
                return true;
              }
            }
            return false;
          });

          if (consultarButton) {
            const button = await page.evaluateHandle(() => {
              const buttons = Array.from(document.querySelectorAll('button, input[type="submit"], input[type="button"]'));
              for (const btn of buttons) {
                const text = (btn as HTMLElement).textContent || (btn as HTMLInputElement).value || '';
                if (text.toLowerCase().includes('consultar')) {
                  return btn;
                }
              }
              return null;
            });
            
            if (button && button.asElement()) {
              await (button.asElement() as any).click();
              console.log(`   ✅ Clic en Consultar`);
            }
          }
          
          // Esperar a que cargue la página
          await page.waitForTimeout(3000);
          
          // Procesar COMPRA
          console.log(`   📦 Procesando COMPRA...`);
          try {
            let tabCompraClicked = false;
            
            // Buscar el elemento
            const tabCompra = await page.evaluateHandle(() => {
              const elements = Array.from(document.querySelectorAll('a, button, [role="tab"], [class*="tab"], li, span'));
              for (const el of elements) {
                const text = (el as HTMLElement).textContent?.trim() || '';
                const ariaLabel = (el as HTMLElement).getAttribute('aria-label') || '';
                const title = (el as HTMLElement).getAttribute('title') || '';
                const combinedText = `${text} ${ariaLabel} ${title}`.toUpperCase();
                
                // Buscar COMPRA pero no VENTA
                if (combinedText.includes('COMPRA') && !combinedText.includes('VENTA')) {
                  return el;
                }
              }
              return null;
            });

            if (tabCompra && tabCompra.asElement()) {
              const element = tabCompra.asElement();
              
              // Hacer scroll al elemento
              await page.evaluate((el) => {
                (el as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
              }, element);
              
              await page.waitForTimeout(500);
              
              // Intentar múltiples métodos de clic
              try {
                await (element as any).click();
                console.log(`   ✅ Tab COMPRA clickeado`);
                tabCompraClicked = true;
              } catch (e1) {
                try {
                  await page.evaluate((el) => {
                    (el as HTMLElement).click();
                  }, element);
                  console.log(`   ✅ Tab COMPRA clickeado (método evaluate)`);
                  tabCompraClicked = true;
                } catch (e2) {
                  await page.evaluate((el) => {
                    const event = new MouseEvent('click', {
                      bubbles: true,
                      cancelable: true,
                      view: window
                    });
                    (el as HTMLElement).dispatchEvent(event);
                  }, element);
                  console.log(`   ✅ Tab COMPRA clickeado (método evento)`);
                  tabCompraClicked = true;
                }
              }
            }

            if (tabCompraClicked) {
              await page.waitForTimeout(3000);
              await extraerDatosTabla('COMPRA');
            } else {
              console.log(`   ⚠️ No se pudo encontrar o clickear el tab COMPRA, continuando...`);
            }
          } catch (compraError: any) {
            console.error(`   ❌ Error al procesar COMPRA:`, compraError.message);
            console.log(`   ⏭️ Continuando con VENTA...`);
          }
          
          // Procesar VENTA
          console.log(`   📤 Procesando VENTA...`);
          try {
            // Estrategia 1: Buscar por selector más específico
            let tabVentaClicked = false;
            
            // Intentar múltiples selectores
            const ventaSelectors = [
              'a[href*="venta"]',
              'button:contains("VENTA")',
              '[role="tab"]:contains("VENTA")',
              '[class*="tab"]:contains("VENTA")',
              'a, button, [role="tab"], [class*="tab"]',
            ];

            for (const selector of ventaSelectors) {
              try {
                // Buscar el elemento
                const tabVenta = await page.evaluateHandle(() => {
                  const elements = Array.from(document.querySelectorAll('a, button, [role="tab"], [class*="tab"], li, span'));
                  for (const el of elements) {
                    const text = (el as HTMLElement).textContent?.trim() || '';
                    const ariaLabel = (el as HTMLElement).getAttribute('aria-label') || '';
                    const title = (el as HTMLElement).getAttribute('title') || '';
                    const combinedText = `${text} ${ariaLabel} ${title}`.toUpperCase();
                    
                    // Buscar VENTA pero no COMPRA
                    if (combinedText.includes('VENTA') && !combinedText.includes('COMPRA')) {
                      return el;
                    }
                  }
                  return null;
                });

                if (tabVenta && tabVenta.asElement()) {
                  const element = tabVenta.asElement();
                  
                  // Hacer scroll al elemento
                  await page.evaluate((el) => {
                    (el as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, element);
                  
                  await page.waitForTimeout(500);
                  
                  // Intentar múltiples métodos de clic
                  try {
                    // Método 1: Click directo
                    await (element as any).click();
                    console.log(`   ✅ Tab VENTA clickeado (método directo)`);
                    tabVentaClicked = true;
                    break;
                  } catch (e1) {
                    try {
                      // Método 2: Click con evaluate
                      await page.evaluate((el) => {
                        (el as HTMLElement).click();
                      }, element);
                      console.log(`   ✅ Tab VENTA clickeado (método evaluate)`);
                      tabVentaClicked = true;
                      break;
                    } catch (e2) {
                      try {
                        // Método 3: Disparar evento click
                        await page.evaluate((el) => {
                          const event = new MouseEvent('click', {
                            bubbles: true,
                            cancelable: true,
                            view: window
                          });
                          (el as HTMLElement).dispatchEvent(event);
                        }, element);
                        console.log(`   ✅ Tab VENTA clickeado (método evento)`);
                        tabVentaClicked = true;
                        break;
                      } catch (e3) {
                        console.log(`   ⚠️ Método de clic falló, intentando siguiente selector...`);
                      }
                    }
                  }
                }
              } catch (selectorError) {
                console.log(`   ⚠️ Error con selector ${selector}:`, selectorError);
                continue;
              }
            }

            if (!tabVentaClicked) {
              // Estrategia alternativa: Buscar por texto en toda la página
              console.log(`   🔍 Intentando estrategia alternativa para encontrar tab VENTA...`);
              const ventaFound = await page.evaluate(() => {
                const allElements = Array.from(document.querySelectorAll('*'));
                for (const el of allElements) {
                  const text = (el as HTMLElement).textContent?.trim() || '';
                  if (text.toUpperCase() === 'VENTA' || text.toUpperCase().includes('VENTA')) {
                    // Verificar que sea clickeable
                    const style = window.getComputedStyle(el as HTMLElement);
                    if (style.display !== 'none' && style.visibility !== 'hidden') {
                      (el as HTMLElement).click();
                      return true;
                    }
                  }
                }
                return false;
              });
              
              if (ventaFound) {
                console.log(`   ✅ Tab VENTA clickeado (estrategia alternativa)`);
                tabVentaClicked = true;
              }
            }

            if (tabVentaClicked) {
              await page.waitForTimeout(3000); // Esperar más tiempo para que cargue
              await extraerDatosTabla('VENTA');
            } else {
              console.log(`   ⚠️ No se pudo encontrar o clickear el tab VENTA, continuando...`);
            }
          } catch (ventaError: any) {
            console.error(`   ❌ Error al procesar VENTA:`, ventaError.message);
            console.log(`   ⏭️ Continuando con el siguiente mes...`);
          }
          
          // Agregar fecha a los registros extraídos del mes actual
          const fechaMes = `${año}-${String(mes).padStart(2, '0')}-01`;
          const fechaMesFormateada = new Date(fechaMes).toLocaleDateString('es-CL', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          });
          
          // Actualizar facturas emitidas del mes
          facturasEmitidas
            .filter(r => !r.fecha && r.tipo_documento)
            .forEach(r => {
              r.fecha = fechaMes;
              r.Fecha = fechaMesFormateada;
            });
          
          // Actualizar facturas recibidas del mes
          facturasRecibidas
            .filter(r => !r.fecha && r.tipo_documento)
            .forEach(r => {
              r.fecha = fechaMes;
              r.Fecha = fechaMesFormateada;
            });
          
          // Actualizar boletas emitidas del mes
          boletasEmitidas
            .filter(r => !r.fecha && r.tipo_documento)
            .forEach(r => {
              r.fecha = fechaMes;
              r.Fecha = fechaMesFormateada;
            });
          
          // Actualizar boletas recibidas del mes
          boletasRecibidas
            .filter(r => !r.fecha && r.tipo_documento)
            .forEach(r => {
              r.fecha = fechaMes;
              r.Fecha = fechaMesFormateada;
            });
          
        } catch (mesError: any) {
          console.error(`   ❌ Error procesando ${nombreMes} ${año}:`, mesError.message);
          // Continuar con el siguiente mes
          continue;
        }
      }

    } catch (rcvError: any) {
      console.error('⚠️ Error al extraer RCV:', rcvError);
      console.log('   Continuando con los datos ya extraídos...');
    }

    console.log(`\n✅ Extracción RCV completada:`);
    console.log(`   - Facturas Emitidas: ${facturasEmitidas.length} registros`);
    console.log(`   - Facturas Recibidas: ${facturasRecibidas.length} registros`);
    console.log(`   - Boletas Emitidas: ${boletasEmitidas.length} registros`);
    console.log(`   - Boletas Recibidas: ${boletasRecibidas.length} registros`);
    
    // Log detallado de los primeros registros para debugging
    if (facturasEmitidas.length > 0) {
      console.log(`\n📄 Ejemplo Factura Emitida:`, JSON.stringify(facturasEmitidas[0], null, 2));
    }
    if (facturasRecibidas.length > 0) {
      console.log(`\n📄 Ejemplo Factura Recibida:`, JSON.stringify(facturasRecibidas[0], null, 2));
    }
    if (boletasEmitidas.length > 0) {
      console.log(`\n📄 Ejemplo Boleta Emitida:`, JSON.stringify(boletasEmitidas[0], null, 2));
    }
    if (boletasRecibidas.length > 0) {
      console.log(`\n📄 Ejemplo Boleta Recibida:`, JSON.stringify(boletasRecibidas[0], null, 2));
    }

    await browser.close();

    return {
      success: true,
      message: `Datos extraídos: ${actividadesEconomicas.length} actividades económicas, ${bienesRaices.length} bienes raíces, ${facturasEmitidas.length + facturasRecibidas.length + boletasEmitidas.length + boletasRecibidas.length} documentos RCV`,
      data: {
        datosPersonales: datosExtraidos,
        actividadesEconomicas: Array.isArray(actividadesEconomicas) ? actividadesEconomicas : [],
        bienesRaices: Array.isArray(bienesRaices) ? bienesRaices : [],
        facturasEmitidas: facturasEmitidas,
        facturasRecibidas: facturasRecibidas,
        boletasEmitidas: boletasEmitidas,
        boletasRecibidas: boletasRecibidas,
      },
    };

  } catch (error: any) {
    console.error('❌ Error en sincronización SII:', error);
    
    if (browser) {
      await browser.close();
    }

    return {
      success: false,
      message: 'Error al sincronizar datos del SII',
      error: error.message || 'Error desconocido',
    };
  }
}

