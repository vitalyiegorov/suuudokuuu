import ExpoModulesCore

struct KeyShortcut: Record {
  @Field var code = ""
  @Field var metaKey = false
  @Field var shiftKey = false
  @Field var title = ""
}
