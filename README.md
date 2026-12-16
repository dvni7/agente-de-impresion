# Agente de Impresión

Agente de impresión local: imprime directo a las impresoras del equipo desde una página web,
sin pasar por el diálogo de impresión del navegador.

## Cómo funciona
- Escucha solo en `127.0.0.1` (nadie de la red lo ve).
- Solo acepta peticiones de **orígenes permitidos** (configurable con `AGENTE_ORIGENES`).
- Solo imprime **órdenes firmadas**; verifica la firma con `certificado.pem` (certificado público).

La clave privada de firma **no** está en este repositorio.

## Construir el instalador
- Windows (`.exe`): lo arma el flujo de CI `.github/workflows/firmar-windows.yml`, que además lo firma.
- Local (Mac + Windows): `./construir.sh` (necesita `makensis`, y `pkgbuild`/`lipo` para el `.pkg` de Mac).

## Firma de código
Free code signing provided by [SignPath.io](https://signpath.io), certificate by [SignPath Foundation](https://signpath.org).

Ver `SIGNPATH.md` para la configuración.

## Licencia
MIT — ver `LICENSE`.
