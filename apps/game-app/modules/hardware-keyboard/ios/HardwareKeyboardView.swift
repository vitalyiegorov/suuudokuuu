import ExpoModulesCore
import UIKit

final class HardwareKeyboardView: ExpoView {
  private static let boardCommands = [
    UIKeyCommand.inputUpArrow: "ArrowUp",
    UIKeyCommand.inputDownArrow: "ArrowDown",
    UIKeyCommand.inputLeftArrow: "ArrowLeft",
    UIKeyCommand.inputRightArrow: "ArrowRight"
  ]

  let onKeyPress = EventDispatcher()
  var shortcuts: [KeyShortcut] = []
  var active = false {
    didSet {
      if active {
        becomeFirstResponder()
      } else {
        resignFirstResponder()
      }
    }
  }

  override var canBecomeFirstResponder: Bool { active }

  override var keyCommands: [UIKeyCommand]? {
    guard active, isFrontmost else { return nil }

    return Self.boardCommands.map { input, code in
      makeCommand(input: input, modifiers: [], code: code, title: "")
    } + shortcuts.map { shortcut in
      var modifiers: UIKeyModifierFlags = shortcut.metaKey ? .command : []
      if shortcut.shiftKey { modifiers.insert(.shift) }

      return makeCommand(
        input: shortcut.code.suffix(1).lowercased(),
        modifiers: modifiers,
        code: shortcut.code,
        title: shortcut.title
      )
    }
  }

  override func didMoveToWindow() {
    super.didMoveToWindow()
    NotificationCenter.default.removeObserver(self, name: UIWindow.didBecomeKeyNotification, object: nil)
    guard let window else { return }

    NotificationCenter.default.addObserver(self, selector: #selector(refocus), name: UIWindow.didBecomeKeyNotification, object: window)
    refocus()
  }

  override func pressesBegan(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
    let keys = presses.compactMap(\.key).filter {
      $0.modifierFlags.isDisjoint(with: [.command, .control, .alternate])
    }
    let strokes = keys.compactMap { key in
      Self.code(of: key).map { Self.stroke(code: $0, modifiers: key.modifierFlags) }
    }

    guard active, isFrontmost, !strokes.isEmpty else {
      return super.pressesBegan(presses, with: event)
    }

    strokes.forEach { onKeyPress($0) }
  }

  private var isFrontmost: Bool {
    var frontmostController = window?.rootViewController
    while let presentedController = frontmostController?.presentedViewController {
      frontmostController = presentedController
    }
    guard let frontmostView = frontmostController?.view else { return false }

    return isDescendant(of: frontmostView)
  }

  private static func code(of key: UIKey) -> String? {
    let usage = key.keyCode
    let printed = key.charactersIgnoringModifiers.uppercased()

    func offset(from first: UIKeyboardHIDUsage, to last: UIKeyboardHIDUsage) -> Int? {
      (first.rawValue...last.rawValue).contains(usage.rawValue) ? usage.rawValue - first.rawValue : nil
    }

    if printed.count == 1, printed.allSatisfy({ $0.isASCII && $0.isLetter }) {
      return "Key\(printed)"
    }
    if let letter = offset(from: .keyboardA, to: .keyboardZ) {
      return "Key\(UnicodeScalar(UInt8(ascii: "A") + UInt8(letter)))"
    }
    if let digit = offset(from: .keyboard1, to: .keyboard9) {
      return "Digit\(digit + 1)"
    }
    if let digit = offset(from: .keypad1, to: .keypad9) {
      return "Numpad\(digit + 1)"
    }

    return [
      .keyboardDeleteOrBackspace: "Backspace",
      .keyboardDeleteForward: "Delete",
      .keyboardEscape: "Escape",
      .keyboardSpacebar: "Space"
    ][usage]
  }

  private static func stroke(code: String, modifiers: UIKeyModifierFlags) -> [String: Any] {
    ["code": code, "metaKey": modifiers.contains(.command), "shiftKey": modifiers.contains(.shift)]
  }

  private func makeCommand(input: String, modifiers: UIKeyModifierFlags, code: String, title: String) -> UIKeyCommand {
    let command = UIKeyCommand(
      title: title,
      action: #selector(handleKeyCommand),
      input: input,
      modifierFlags: modifiers,
      propertyList: Self.stroke(code: code, modifiers: modifiers)
    )
    command.wantsPriorityOverSystemBehavior = true
    command.allowsAutomaticLocalization = false
    command.allowsAutomaticMirroring = false
    return command
  }

  @objc private func refocus() {
    if active {
      becomeFirstResponder()
    }
  }

  @objc private func handleKeyCommand(_ command: UIKeyCommand) {
    guard isFrontmost, let stroke = command.propertyList as? [String: Any] else { return }

    onKeyPress(stroke)
  }
}
