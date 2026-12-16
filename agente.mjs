// Agente de impresión de Independencia: programa pequeño que corre en el computador de la persona
// y recibe órdenes SOLO de nuestro visor. Hace lo mismo que QZ Tray, pero es nuestro.
//   - Escucha solo en 127.0.0.1 (nadie de la red lo ve).
//   - Solo acepta páginas de origenes permitidos (CORS).
//   - Cada orden de impresión viene firmada por el servidor del visor (certificado.pem): sin firma válida no imprime.
// Uso: node agente.mjs        (Mac / Linux: usa lp; Windows: usa PowerShell)
import { execFile } from 'node:child_process';
import { createHash, createVerify } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = 1;
const PUERTO = Number(process.env.AGENTE_PUERTO || 18652);
const CERTIFICADO = readFileSync(process.env.AGENTE_CERTIFICADO || fileURLToPath(new URL('certificado.pem', import.meta.url)), 'utf8');
// Origenes de páginas que pueden hablar con el agente. En producción: solo el dominio fijo del visor.
// Para producción conviene dejar SOLO el dominio definitivo: AGENTE_ORIGENES='^https://visor\\.cindependencia\\.cl$'
// Por defecto se aceptan el dominio definitivo + localhost y túneles de prueba (Cloudflare).
const ORIGENES = new RegExp(process.env.AGENTE_ORIGENES || '^(https://visor\\.cindependencia\\.cl|http://localhost:\\d+|https://[a-z0-9-]+\\.trycloudflare\\.com)$');
const NO_IMPRESORAS = /pdf|xps|onenote|fax|guardar|save|preview/i; // destinos que crean archivos
const WINDOWS = process.platform === 'win32';

const ejecutar = (cmd, args) => new Promise((ok, no) => execFile(cmd, args, { timeout: 60000 }, (e, salida, err) => (e ? no(new Error((err || e.message).trim())) : ok(salida))));

async function impresoras() {
  const salida = WINDOWS
    ? await ejecutar('powershell', ['-NoProfile', '-Command', 'Get-Printer | ForEach-Object { $_.Name }'])
    : await ejecutar('lpstat', ['-e']);
  return salida.split(/\r?\n/).map((x) => x.trim()).filter((x) => x && !NO_IMPRESORAS.test(x));
}

const PS_IMPRIMIR = `param($impresora,$archivo)
Add-Type -AssemblyName System.Drawing
$img=[System.Drawing.Image]::FromFile($archivo)
$pd=New-Object System.Drawing.Printing.PrintDocument
$pd.PrinterSettings.PrinterName=$impresora
$pd.add_PrintPage({param($s,$e)
  $r=$e.PageBounds; $k=[Math]::Min($r.Width/$img.Width,$r.Height/$img.Height)
  $e.Graphics.DrawImage($img,0,0,[int]($img.Width*$k),[int]($img.Height*$k)) })
$pd.Print(); $img.Dispose()`;

async function imprimir(impresora, hojas) {
  const carpeta = mkdtempSync(join(tmpdir(), 'independencia-'));
  try {
    const archivos = hojas.map((b64, i) => { const f = join(carpeta, 'hoja' + i + '.png'); writeFileSync(f, Buffer.from(b64, 'base64')); return f; });
    if (WINDOWS) {
      writeFileSync(join(carpeta, 'imprimir.ps1'), PS_IMPRIMIR);
      for (const f of archivos) await ejecutar('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(carpeta, 'imprimir.ps1'), impresora, f]);
    } else {
      await ejecutar('lp', ['-d', impresora, '-o', 'fit-to-page', ...archivos]);
    }
  } finally { setTimeout(() => rmSync(carpeta, { recursive: true, force: true }), 120000); }
}

// La orden viene firmada por el servidor: {exp, impresora, huella de las hojas}.
function firmaValida({ pedido, firma, impresora, hojas }) {
  if (typeof pedido !== 'string' || typeof firma !== 'string') return false;
  if (!createVerify('RSA-SHA512').update(pedido).verify(CERTIFICADO, firma, 'base64')) return false;
  const p = JSON.parse(pedido);
  const huella = createHash('sha256').update(hojas.join('|')).digest('hex');
  return p.impresora === impresora && p.huella === huella && Date.now() < p.exp;
}

async function leer(req) {
  let t = '';
  for await (const parte of req) { t += parte; if (t.length > 60e6) throw new Error('Demasiado grande'); }
  return JSON.parse(t);
}

createServer(async (req, res) => {
  const origen = req.headers.origin || '';
  const permitido = ORIGENES.test(origen);
  const cabeceras = permitido ? {
    'Access-Control-Allow-Origin': origen, 'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Private-Network': 'true', Vary: 'Origin',
  } : {};
  const responder = (codigo, cuerpo) => { res.writeHead(codigo, { 'Content-Type': 'application/json', ...cabeceras }); res.end(JSON.stringify(cuerpo)); };
  if (req.method === 'OPTIONS') { res.writeHead(permitido ? 204 : 403, cabeceras); return res.end(); }
  if (!permitido) return responder(403, { error: 'Origen no permitido.' });
  const ruta = new URL(req.url, 'http://x').pathname;
  try {
    if (ruta === '/estado') return responder(200, { ok: true, version: VERSION });
    if (ruta === '/impresoras') return responder(200, await impresoras());
    if (ruta === '/imprimir' && req.method === 'POST') {
      const cuerpo = await leer(req);
      if (!Array.isArray(cuerpo.hojas) || !cuerpo.hojas.length || !cuerpo.hojas.every((h) => typeof h === 'string')) return responder(400, { error: 'Sin hojas.' });
      if (!firmaValida(cuerpo)) return responder(403, { error: 'Orden sin firma válida.' });
      if (!(await impresoras()).includes(cuerpo.impresora)) return responder(400, { error: 'Impresora no disponible.' });
      await imprimir(cuerpo.impresora, cuerpo.hojas);
      return responder(200, { ok: true });
    }
    responder(404, { error: 'No encontrado' });
  } catch (e) { responder(500, { error: e.message }); }
}).listen(PUERTO, '127.0.0.1', () => console.log('Agente de impresión de Independencia en 127.0.0.1:' + PUERTO));
