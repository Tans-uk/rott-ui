package com.tansuk.rottui

import android.app.Activity
import android.content.res.Configuration
import android.graphics.Color
import android.os.Build
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.ReactApplicationContext
import java.lang.ref.WeakReference

/**
 * Colours the buttons of the navigation bar, for which React Native has no API, and keeps both bars
 * as the screens ask for them when the app moves to another activity.
 *
 * All fields are read and written on the UI thread. Activities are held weakly: this module lives
 * longer than they do.
 */
internal class RottSystemBarsModule(reactContext: ReactApplicationContext) :
    NativeRottSystemBarsSpec(reactContext), LifecycleEventListener {

  /** What the status bar of an activity looked like when it was paused. */
  private class PausedStatusBar(
      val activity: WeakReference<Activity>,
      val visible: Boolean,
      val darkIcons: Boolean
  )

  /** What the screens ask for: [LIGHT], [DARK] or, when none names a style, [DEFAULT]. */
  private var navigationBarStyle = DEFAULT

  /** The activity that has [navigationBarStyle]; empty while none has it. */
  private var styledActivity = WeakReference<Activity>(null)

  private var pausedStatusBar: PausedStatusBar? = null

  override fun initialize() {
    reactApplicationContext.addLifecycleEventListener(this)
  }

  override fun invalidate() {
    reactApplicationContext.removeLifecycleEventListener(this)
  }

  override fun setNavigationBarStyle(style: String) {
    reactApplicationContext.runOnUiQueueThread {
      // Kept before the activity is looked for: without one, the next resume applies it.
      navigationBarStyle = style
      styledActivity.clear()
      reactApplicationContext.currentActivity?.let(::styleNavigationBar)
    }
  }

  override fun onHostResume() {
    val activity = reactApplicationContext.currentActivity ?: return
    if (styledActivity.get() !== activity) styleNavigationBar(activity)

    val paused = pausedStatusBar
    if (paused?.activity?.get() === activity) return

    // The first activity, or another one.
    insetsController(activity).run {
      // A swipe shows a hidden bar for a moment only. React Native asks for this as well, but
      // react-native-keyboard-controller, which puts its own status bar module in place, does not.
      systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE

      // StatusBar does not hide the bar again when it believes that it is hidden, and it does not
      // know that this is another window.
      if (paused != null) {
        isAppearanceLightStatusBars = paused.darkIcons
        if (paused.visible) {
          show(WindowInsetsCompat.Type.statusBars())
        } else {
          hide(WindowInsetsCompat.Type.statusBars())
        }
      }
    }
  }

  override fun onHostPause() {
    val activity = reactApplicationContext.currentActivity ?: return
    // Read from the window, so that a StatusBar the app renders itself counts as well. There are no
    // insets when the activity is paused before it was drawn: the bar is still as it was put back.
    val insets = ViewCompat.getRootWindowInsets(activity.window.decorView)

    pausedStatusBar =
        PausedStatusBar(
            WeakReference(activity),
            insets?.isVisible(WindowInsetsCompat.Type.statusBars())
                ?: pausedStatusBar?.visible
                ?: true,
            insetsController(activity).isAppearanceLightStatusBars)
  }

  /**
   * React Native unmounts the app together with its activity and starts it afresh in the next one,
   * often on another screen. From then on its StatusBar counts from a visible bar, as a new window
   * has one, and sends what differs. A bar hidden from here would stay hidden on a screen that
   * wants to see it.
   */
  override fun onHostDestroy() {
    pausedStatusBar = null
  }

  @Suppress("DEPRECATION") // navigationBarColor: from Android 15 on it is always transparent.
  private fun styleNavigationBar(activity: Activity) {
    styledActivity = WeakReference(activity)
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O_MR1) {
      // A dark bar with light buttons, whatever the screens ask for. React Native makes it whitish
      // on Android 8.0 in the light theme.
      activity.window.navigationBarColor = DARK_BAR
      insetsController(activity).isAppearanceLightNavigationBars = false
      return
    }

    activity.window.navigationBarColor = Color.TRANSPARENT
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      // Without the half transparent strip that the system draws under three buttons.
      activity.window.isNavigationBarContrastEnforced = false
    }
    // Light here is the bar: it gets dark buttons.
    insetsController(activity).isAppearanceLightNavigationBars =
        when (navigationBarStyle) {
          LIGHT -> false
          DARK -> true
          else -> !isInNightMode(activity)
        }
  }

  private fun insetsController(activity: Activity) =
      WindowInsetsControllerCompat(activity.window, activity.window.decorView)

  private fun isInNightMode(activity: Activity): Boolean {
    val nightMode = activity.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
    return nightMode == Configuration.UI_MODE_NIGHT_YES
  }

  private companion object {
    const val LIGHT = "light"
    const val DARK = "dark"
    const val DEFAULT = "default"

    // The half transparent one that React Native uses in the dark theme.
    val DARK_BAR = Color.argb(0x80, 0x1b, 0x1b, 0x1b)
  }
}
