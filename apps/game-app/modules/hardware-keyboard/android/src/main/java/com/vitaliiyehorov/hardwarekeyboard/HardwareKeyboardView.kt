package com.vitaliiyehorov.hardwarekeyboard

import android.content.Context
import android.view.KeyEvent
import androidx.core.view.ViewCompat
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView

class HardwareKeyboardView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  private val onKeyPress by EventDispatcher()

  var shortcuts = emptyList<KeyShortcut>()
  var active = false
    set(value) {
      field = value
      takeFocus()
    }

  init {
    isFocusable = true
    isFocusableInTouchMode = true
    ViewCompat.addOnUnhandledKeyEventListener(this) { _, event -> handleKey(event) }
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    takeFocus()
  }

  private fun takeFocus() {
    post {
      if (active) requestFocus()
    }
  }

  private fun handleKey(event: KeyEvent): Boolean {
    val code = findCode(event)
    val isMetaKey = event.isCtrlPressed || event.isMetaPressed

    if (!active || code == null || event.action != KeyEvent.ACTION_DOWN || event.isAltPressed) {
      return false
    }

    if ((isMetaKey || code.startsWith("Key")) && shortcuts.none { it.code == code && it.metaKey == isMetaKey }) {
      return false
    }

    if (code.startsWith("Arrow")) requestFocus()

    if (event.repeatCount == 0 || isMetaKey || code.startsWith("Arrow")) {
      onKeyPress(mapOf("code" to code, "metaKey" to isMetaKey, "shiftKey" to event.isShiftPressed))
    }

    return true
  }

  private fun findCode(event: KeyEvent): String? = when (val keyCode = event.keyCode) {
    in KeyEvent.KEYCODE_A..KeyEvent.KEYCODE_Z -> "Key${'A' + keyCode - KeyEvent.KEYCODE_A}"
    in KeyEvent.KEYCODE_1..KeyEvent.KEYCODE_9 -> "Digit${keyCode - KeyEvent.KEYCODE_0}"
    in KeyEvent.KEYCODE_NUMPAD_1..KeyEvent.KEYCODE_NUMPAD_9 ->
      if (event.isNumLockOn) "Numpad${keyCode - KeyEvent.KEYCODE_NUMPAD_0}" else null
    KeyEvent.KEYCODE_DPAD_UP -> "ArrowUp"
    KeyEvent.KEYCODE_DPAD_DOWN -> "ArrowDown"
    KeyEvent.KEYCODE_DPAD_LEFT -> "ArrowLeft"
    KeyEvent.KEYCODE_DPAD_RIGHT -> "ArrowRight"
    KeyEvent.KEYCODE_SPACE -> "Space"
    KeyEvent.KEYCODE_ESCAPE -> "Escape"
    KeyEvent.KEYCODE_DEL -> "Backspace"
    KeyEvent.KEYCODE_FORWARD_DEL -> "Delete"
    else -> null
  }
}
