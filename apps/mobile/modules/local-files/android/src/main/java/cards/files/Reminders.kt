package cards.files

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar
import java.util.UUID

class Reminders : BroadcastReceiver() {
  companion object {
    private const val CHANNEL = "study"
    private const val FLAGS = PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
    private fun store(c: Context) = c.getSharedPreferences("local_lessons", Context.MODE_PRIVATE)
    private fun alarms(c: Context) = c.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    private fun notices(c: Context) = c.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    private fun alarm(c: Context, token: String) = PendingIntent.getBroadcast(c, 0,
      Intent(c, Reminders::class.java).setAction(token), FLAGS)

    private fun settings(c: Context) = c.getSharedPreferences("lesson_settings", Context.MODE_PRIVATE)
    private fun language(c: Context) = settings(c).getString("language", "en")

    fun setLanguage(c: Context, value: String) {
      require(value in setOf("en", "uk", "ru"))
      settings(c).edit().putString("language", value).apply()
      if (Build.VERSION.SDK_INT >= 26 && notices(c).getNotificationChannel(CHANNEL) != null) allowed(c)
    }

    fun allowed(c: Context): Boolean {
      val manager = notices(c)
      if (Build.VERSION.SDK_INT >= 26) {
        val name = when (language(c)) {
          "ru" -> "Занятия"
          "uk" -> "Заняття"
          else -> "Lessons"
        }
        manager.createNotificationChannel(NotificationChannel(CHANNEL, name, NotificationManager.IMPORTANCE_DEFAULT))
        if (manager.getNotificationChannel(CHANNEL)?.importance == NotificationManager.IMPORTANCE_NONE) return false
      }
      return manager.areNotificationsEnabled()
    }

    private fun schedule(c: Context, token: String, row: JSONObject) {
      val minute = row.getInt("minute")
      val weekdays = row.getInt("weekdays")
      val now = System.currentTimeMillis()
      for (offset in 0..7) {
        val day = Calendar.getInstance().apply {
          timeInMillis = now
          add(Calendar.DAY_OF_MONTH, offset)
          set(Calendar.HOUR_OF_DAY, minute / 60)
          set(Calendar.MINUTE, minute % 60)
          set(Calendar.SECOND, 0)
          set(Calendar.MILLISECOND, 0)
        }
        val bit = 1 shl ((day.get(Calendar.DAY_OF_WEEK) + 5) % 7)
        if ((weekdays and bit) != 0 && day.timeInMillis > now) {
          alarms(c).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, day.timeInMillis, alarm(c, token))
          return
        }
      }
    }

    @Synchronized fun sync(c: Context, text: String) {
      require(text.length <= 16000)
      val plan = JSONArray(text)
      require(plan.length() <= 100)
      val old = store(c).all
      val keep = mutableMapOf<String, JSONObject>()
      for (i in 0 until plan.length()) {
        val row = plan.getJSONObject(i)
        val id = row.getString("id")
        require(UUID.fromString(id).toString() == id && row.getInt("minute") in 0..1439 &&
          row.getInt("weekdays") in 1..127 && row.length() == 3)
        val token = old.entries.find { it.value == row.toString() }?.key ?: UUID.randomUUID().toString()
        keep[token] = row
      }
      val edit = store(c).edit().clear()
      for ((key, row) in keep) edit.putString(key, row.toString())
      check(edit.commit())
      for (key in old.keys - keep.keys) {
        alarms(c).cancel(alarm(c, key))
        notices(c).cancel(key, 1)
      }
      // The OS may drop an alarm while its persisted plan survives. Same PendingIntent replaces it.
      for ((token, row) in keep) schedule(c, token, row)
    }

    fun tap(c: Context, intent: Intent?): String? {
      val token = intent?.getStringExtra("lesson_token") ?: return null
      if (token.length != 36) return null
      return store(c).getString(token, null)?.let { JSONObject(it).getString("id") }
    }
  }

  override fun onReceive(context: Context, intent: Intent) {
    synchronized(Companion) {
      for ((token, value) in store(context).all) {
        val row = JSONObject(value as String)
        if (intent.action != token) {
          if (intent.action in listOf(Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_TIME_CHANGED,
              Intent.ACTION_TIMEZONE_CHANGED, Intent.ACTION_MY_PACKAGE_REPLACED)) schedule(context, token, row)
          continue
        }
        schedule(context, token, row)
        if (!allowed(context)) return
        val launch = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return
        launch.putExtra("lesson_token", token).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        val open = PendingIntent.getActivity(context, 0, launch.setAction(token), FLAGS or PendingIntent.FLAG_ONE_SHOT)
        val builder = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(context, CHANNEL) else Notification.Builder(context)
        val notice = builder.setSmallIcon(android.R.drawable.ic_popup_reminder)
          .setContentTitle("Learning Cards").setContentText(when (language(context)) {
            "ru" -> "Пора повторить карточки"
            "uk" -> "Час повторити картки"
            else -> "Time to review your cards"
          })
          .setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(open).setAutoCancel(true).build()
        try { notices(context).notify(token, 1, notice) } catch (_: SecurityException) { /* permission revoked */ }
      }
    }
  }
}
