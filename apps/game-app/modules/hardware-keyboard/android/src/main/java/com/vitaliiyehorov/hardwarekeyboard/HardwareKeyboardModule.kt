package com.vitaliiyehorov.hardwarekeyboard

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class HardwareKeyboardModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("hardware-keyboard")

    View(HardwareKeyboardView::class) {
      Events("onKeyPress")

      Prop("active") { view: HardwareKeyboardView, active: Boolean ->
        view.active = active
      }

      Prop("shortcuts") { view: HardwareKeyboardView, shortcuts: List<KeyShortcut> ->
        view.shortcuts = shortcuts
      }
    }
  }
}
