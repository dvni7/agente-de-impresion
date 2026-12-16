# Agente de Impresión Independencia

Agente de impresión local del visor de documentos de Constructora Independencia.
Permite imprimir desde el visor usando las impresoras del propio equipo.

- Escucha solo en `127.0.0.1` (nadie de la red lo ve).
- Solo acepta páginas de orígenes permitidos (el dominio del visor).
- Solo imprime órdenes **firmadas por el servidor**; verifica la firma con `certificado.pem` (certificado público).

La clave privada de firma **no** está aquí: vive solo en el servidor del visor.

## Construir el instalador
- Windows (`.exe`): lo arma el flujo de CI `.github/workflows/firmar-windows.yml`, que además lo firma.
- Local (Mac + Windows): `./construir.sh` (necesita `makensis`, y `pkgbuild`/`lipo` para el `.pkg` de Mac).

## Firma de código
Free code signing provided by [SignPath.io](https://signpath.io), certificate by [SignPath Foundation](https://signpath.org).

Ver `SIGNPATH.md` para la configuración.

## Licencia
MIT — ver `LICENSE`.
