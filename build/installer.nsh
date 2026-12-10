!include "nsDialogs.nsh"

!ifndef BUILD_UNINSTALLER
  Var DesktopShortcutCheckbox
  Var CreateDesktopShortcut

  !macro customInit
    StrCpy $CreateDesktopShortcut "0"
  !macroend

  !macro customWelcomePage
    Page custom SubMITWelcomePageCreate SubMITWelcomePageLeave
  !macroend

  Function SubMITWelcomePageCreate
    nsDialogs::Create 1018
    Pop $0
    ${If} $0 == error
      Abort
    ${EndIf}
    ${NSD_CreateLabel} 0 0 100% 32u "Welcome to SubMIT Africa v3.4.0 - the compliance workspace for 54 African jurisdictions."
    Pop $1
    ${NSD_CreateLabel} 0 38u 100% 52u "This wizard installs the application, its local database, the compliance runtimes and the built-in Emma-i AI (free, unlimited, runs on this PC, no key needed). On first launch SubMIT sets up its database and downloads the best AI model for this PC from Hugging Face (verified), while you continue."
    Pop $1
    ${NSD_CreateLabel} 0 98u 100% 52u "SubMIT stores accounts and records in a local SQLite database that it provisions and manages. Review the first-run guide for data handling and backup guidance before using sensitive records."
    Pop $1
    nsDialogs::Show
  FunctionEnd

  Function SubMITWelcomePageLeave
  FunctionEnd

  !macro customPageAfterChangeDir
    Page custom SubMITShortcutPageCreate SubMITShortcutPageLeave
  !macroend

  Function SubMITShortcutPageCreate
    nsDialogs::Create 1018
    Pop $0
    ${If} $0 == error
      Abort
    ${EndIf}
    ${NSD_CreateLabel} 0 0 100% 28u "The Start menu shortcut will always launch the installed SubMIT application directly."
    Pop $1
    ${NSD_CreateCheckbox} 0 40u 100% 18u "Create a desktop shortcut"
    Pop $DesktopShortcutCheckbox
    ${NSD_Uncheck} $DesktopShortcutCheckbox
    ${NSD_CreateLabel} 0 76u 100% 38u "SubMIT appears in the taskbar while it runs. To keep it there, right-click its taskbar icon and choose Pin to taskbar (Windows only lets you pin apps yourself)."
    Pop $1
    nsDialogs::Show
  FunctionEnd

  Function SubMITShortcutPageLeave
    ${NSD_GetState} $DesktopShortcutCheckbox $0
    ${If} $0 == ${BST_CHECKED}
      StrCpy $CreateDesktopShortcut "1"
    ${Else}
      StrCpy $CreateDesktopShortcut "0"
    ${EndIf}
  FunctionEnd

  !macro customInstall
      ${If} $CreateDesktopShortcut == "1"
        CreateShortCut "$DESKTOP\SubMIT International.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}" "" "$INSTDIR\${APP_EXECUTABLE_FILENAME}" 0
      ${EndIf}
    !macroend
!endif

!macro customUnInstall
  Delete "$DESKTOP\SubMIT International.lnk"
!macroend
