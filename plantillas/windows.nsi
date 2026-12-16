Unicode true
!include "MUI2.nsh"
Name "Agente de Impresión Independencia"
BrandingText "Constructora Independencia"
OutFile "${SALIDA}"
InstallDir "$PROGRAMFILES64\Independencia\Agente"
RequestExecutionLevel admin
!define MUI_ICON "icono.ico"
!define MUI_UNICON "icono.ico"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"
VIProductVersion "1.0.0.0"
VIAddVersionKey /LANG=${LANG_SPANISH} "ProductName" "Agente de Impresión Independencia"
VIAddVersionKey /LANG=${LANG_SPANISH} "CompanyName" "Constructora Independencia"
VIAddVersionKey /LANG=${LANG_SPANISH} "FileDescription" "Instalador del Agente de Impresión Independencia"
VIAddVersionKey /LANG=${LANG_SPANISH} "LegalCopyright" "Constructora Independencia"
VIAddVersionKey /LANG=${LANG_SPANISH} "FileVersion" "1.0.0.0"

Section
  SetOutPath "$INSTDIR"
  nsExec::Exec 'taskkill /F /IM independencia-agente.exe'
  Sleep 500
  File "${ORIGEN}\independencia-agente.exe"
  File "${ORIGEN}\agente.mjs"
  File "${ORIGEN}\certificado.pem"
  File "${ORIGEN}\lanzar.vbs"
  File "icono.ico"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Run" "IndependenciaAgente" 'wscript.exe "$INSTDIR\lanzar.vbs"'
  WriteUninstaller "$INSTDIR\desinstalar.exe"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\IndependenciaAgente" "DisplayName" "Agente de Impresión Independencia"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\IndependenciaAgente" "UninstallString" '"$INSTDIR\desinstalar.exe"'
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\IndependenciaAgente" "DisplayIcon" "$INSTDIR\icono.ico"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\IndependenciaAgente" "Publisher" "Constructora Independencia"
  Exec 'wscript.exe "$INSTDIR\lanzar.vbs"'
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM independencia-agente.exe'
  Sleep 500
  DeleteRegValue HKLM "Software\Microsoft\Windows\CurrentVersion\Run" "IndependenciaAgente"
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\IndependenciaAgente"
  RMDir /r "$INSTDIR"
SectionEnd
