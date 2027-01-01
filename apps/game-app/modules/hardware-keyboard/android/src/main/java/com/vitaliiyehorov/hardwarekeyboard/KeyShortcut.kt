package com.vitaliiyehorov.hardwarekeyboard

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class KeyShortcut : Record {
  @Field val code: String = ""
  @Field val metaKey: Boolean = false
}
