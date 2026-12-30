package cards.files

import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.ByteArrayOutputStream
import java.nio.ByteBuffer

private const val LIMIT = 4 * 1024 * 1024
private const val REQUEST = 46125
private class Request(val promise: Promise, val output: ByteArray?)

class LocalFilesModule : Module() {
  private var pending: Request? = null

  override fun definition() = ModuleDefinition {
    Name("LocalFiles")
    Events("lesson")
    Function("notificationsAllowed") { Reminders.allowed(requireNotNull(appContext.reactContext)) }
    Function("reminderLanguage") { language: String ->
      Reminders.setLanguage(requireNotNull(appContext.reactContext), language)
    }
    Function("syncLessons") { plan: String ->
      Reminders.sync(requireNotNull(appContext.reactContext), plan)
    }
    Function("initialLesson") {
      val activity = appContext.currentActivity
      val id = activity?.let { Reminders.tap(it, it.intent) }
      activity?.intent?.removeExtra("lesson_token")
      id
    }
    OnNewIntent { intent ->
      val id = appContext.reactContext?.let { Reminders.tap(it, intent) }
      if (id != null) sendEvent("lesson", mapOf("id" to id))
    }

    AsyncFunction("pick") { csv: Boolean, text: String?, promise: Promise ->
      val activity = appContext.currentActivity
      val bytes = text?.toByteArray(Charsets.UTF_8)
      if (activity == null || (bytes?.size ?: 0) > LIMIT) {
        promise.reject("FILE", "File unavailable", null)
      } else activity.runOnUiThread {
        if (pending != null) {
          promise.reject("BUSY", "Busy", null)
          return@runOnUiThread
        }
        try {
          val intent = Intent(if (bytes == null) Intent.ACTION_OPEN_DOCUMENT else Intent.ACTION_CREATE_DOCUMENT)
          intent.addCategory(Intent.CATEGORY_OPENABLE)
          intent.putExtra(Intent.EXTRA_LOCAL_ONLY, true)
          intent.type = if (bytes == null) "*/*" else if (csv) "text/csv" else "application/json"
          if (bytes != null) intent.putExtra(Intent.EXTRA_TITLE, if (csv) "cards.csv" else "learning-cards.json")
          val picker = activity.packageManager.resolveActivity(intent, PackageManager.MATCH_SYSTEM_ONLY)
          intent.setPackage(requireNotNull(picker).activityInfo.packageName)
          pending = Request(promise, bytes)
          activity.startActivityForResult(intent, REQUEST)
        } catch (_: Exception) {
          pending = null
          promise.reject("FILE", "Picker unavailable", null)
        }
      }
    }

    OnActivityResult { activity, result ->
      if (result.requestCode != REQUEST) return@OnActivityResult
      val request = pending ?: return@OnActivityResult
      pending = null
      if (result.resultCode != Activity.RESULT_OK) {
        request.promise.resolve(null)
        return@OnActivityResult
      }
      val resolver = activity.applicationContext.contentResolver
      Thread {
        try {
          val uri = requireNotNull(result.data?.data)
          require(uri.scheme == "content" && !uri.authority.isNullOrBlank())
          if (request.output != null) {
            requireNotNull(resolver.openOutputStream(uri, "wt")).use { it.write(request.output) }
            request.promise.resolve("saved")
          } else {
            val buffer = ByteArray(8192)
            val bytes = ByteArrayOutputStream()
            requireNotNull(resolver.openInputStream(uri)).use { input ->
              while (true) {
                val count = input.read(buffer)
                if (count < 0) break
                require(count > 0 && count <= LIMIT - bytes.size())
                bytes.write(buffer, 0, count)
              }
            }
            val decoded = Charsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes.toByteArray()))
            request.promise.resolve(decoded.toString().removePrefix("\uFEFF"))
          }
        } catch (_: Exception) {
          request.promise.reject("FILE", "Transfer failed", null)
        }
      }.start()
    }
  }
}
