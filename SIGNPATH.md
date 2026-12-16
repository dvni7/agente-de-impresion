# Firmar el agente gratis con SignPath Foundation

SignPath Foundation firma gratis el instalador de **proyectos open source**. Con la firma, Windows
y Chrome/Brave dejan de mostrar el aviso de "archivo peligroso" al descargar y abrir el `.exe`,
**sin comprar certificado y sin configurar nada en el equipo de la persona**.

## Lo que hay que aceptar
- El **agente** (no el visor ni el DRM) vive en un **repositorio público** con licencia MIT (ya está `LICENSE`).
- El build es **automático desde ese repo** (GitHub Actions). SignPath firma lo que produce ese build.
- Todos con **doble factor (MFA)** en GitHub y SignPath.
- Hay que mostrar el crédito: *"Free code signing provided by SignPath.io, certificate by SignPath Foundation"*.
- El **editor** que verá la persona será **"SignPath Foundation"**, no Constructora Independencia.

## Importante: esto cubre Windows, NO Mac
SignPath firma el `.exe` (Windows). El `.pkg` de **Mac** necesita aparte el **Apple Developer ID + notarización**
(USD 99/año). SignPath no reemplaza la notarización de Apple.

## El agente no tiene secretos
Solo incluye `certificado.pem`, que es el certificado **público** con el que el agente verifica las órdenes
del servidor. La clave privada de firma vive en el servidor (`screenveil-data/qz/`), nunca en el agente.
Por eso es seguro hacerlo público.

## Pasos

### 1. Crear el repo público del agente
- Repo público nuevo, por ejemplo `grupoindependencia/agente-impresion-independencia`.
- Subir el contenido de esta carpeta `agente/` a la raíz del repo:
  `agente.mjs`, `certificado.pem`, `plantillas/`, `construir.sh`, `LICENSE`.
- Crear `.github/workflows/firmar-windows.yml` con el contenido de `ci-firmar-windows.yml` (está aquí al lado).
- Agregar el crédito de SignPath al README del repo.

### 2. Postular a SignPath Foundation
- Entrar a https://signpath.org/ y postular el proyecto open source.
- Revisan que cumpla (licencia OSI, repo público, build automático). Puede tardar unos días.

### 3. Conectar y configurar (cuando aprueben)
- En SignPath: crear la organización, el proyecto (`project-slug`) y un *signing policy* (`signing-policy-slug`).
- Instalar la app de SignPath en el repo de GitHub.
- Guardar el token de SignPath en el repo: Settings -> Secrets -> Actions -> `SIGNPATH_API_TOKEN`.
- Reemplazar en el workflow los valores `<TU-ORGANIZATION-ID>`, `project-slug` y `signing-policy-slug`.

### 4. Probar
- Hacer push a `main` (o correr el workflow a mano).
- Baja el artefacto `instalador-firmado` y pruébalo en Windows: al descargar y abrir ya no debería salir el aviso.

### 5. Conectar al visor
- Subir ese `.exe` firmado como release (igual que hoy `agente-v3`), o dejar que el visor lo sirva.
- Listo: la persona aprieta Imprimir, baja el instalador firmado y no ve avisos.
