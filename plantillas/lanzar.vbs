' Arranca el agente sin ventana.
Set sh = CreateObject("WScript.Shell")
dir = Left(WScript.ScriptFullName, InStrRev(WScript.ScriptFullName, "\"))
sh.Run """" & dir & "independencia-agente.exe"" """ & dir & "agente.mjs""", 0, False
