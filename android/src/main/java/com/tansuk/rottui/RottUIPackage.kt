package com.tansuk.rottui

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

/**
 * The library's Android modules. RottScreen, the third spec in src/specs, exists on iOS only, so
 * asking for it here gives null.
 */
class RottUIPackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
      when (name) {
        NativeRottContactsSpec.NAME -> RottContactsModule(reactContext)
        NativeRottSystemBarsSpec.NAME -> RottSystemBarsModule(reactContext)
        else -> null
      }

  override fun getReactModuleInfoProvider(): ReactModuleInfoProvider = ReactModuleInfoProvider {
    mapOf(
        NativeRottContactsSpec.NAME to
            infoOf(NativeRottContactsSpec.NAME, RottContactsModule::class.java),
        NativeRottSystemBarsSpec.NAME to
            infoOf(NativeRottSystemBarsSpec.NAME, RottSystemBarsModule::class.java))
  }

  private fun infoOf(name: String, module: Class<out NativeModule>) =
      ReactModuleInfo(
          name,
          module.name,
          false, // canOverrideExistingModule
          false, // needsEagerInit
          false, // isCxxModule
          true, // isTurboModule
      )
}
