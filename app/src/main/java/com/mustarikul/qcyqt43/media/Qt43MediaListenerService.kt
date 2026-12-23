package com.mustarikul.qcyqt43.media

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.media.AudioManager
import android.media.MediaMetadata
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.os.SystemClock
import android.provider.Settings
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import com.mustarikul.qcyqt43.ui.extractVibrantSeedColor
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlin.math.max
import kotlin.math.roundToInt

data class NowPlayingInfo(
    val hasActiveSession: Boolean = false,
    val title: String = "",
    val artist: String = "",
    val album: String = "",
    val isPlaying: Boolean = false,
    val durationMs: Long = 0L,
    val positionMs: Long = 0L,
    val lastUpdateElapsedMs: Long = 0L,
    val artwork: Bitmap? = null,
    val seedArgb: Int? = null,
    val sourcePackage: String = ""
) {
    fun currentPositionMs(nowElapsedMs: Long = SystemClock.elapsedRealtime()): Long {
        if (!isPlaying || lastUpdateElapsedMs <= 0L) return positionMs.coerceAtLeast(0L)
        val delta = (nowElapsedMs - lastUpdateElapsedMs).coerceAtLeast(0L)
        val est = positionMs + delta
        return if (durationMs > 0L) est.coerceAtMost(durationMs) else est
    }
}

object Qt43MediaHub {
    private val _nowPlaying = MutableStateFlow(NowPlayingInfo())
    val nowPlaying: StateFlow<NowPlayingInfo> = _nowPlaying.asStateFlow()

    private val _hasAccess = MutableStateFlow(false)
    val hasAccess: StateFlow<Boolean> = _hasAccess.asStateFlow()

    private var activeController: MediaController? = null
    private var lastArtworkSignature: String? = null
    private var cachedSeedArgb: Int? = null

    private val controllerCallback = object : MediaController.Callback() {
        override fun onPlaybackStateChanged(state: PlaybackState?) {
            pushUpdate(activeController)
        }

        override fun onMetadataChanged(metadata: MediaMetadata?) {
            pushUpdate(activeController)
        }

        override fun onSessionDestroyed() {
            activeController = null
            _nowPlaying.value = NowPlayingInfo()
        }
    }

    fun isNotificationAccessEnabled(context: Context): Boolean {
        val enabled = Settings.Secure.getString(
            context.contentResolver,
            "enabled_notification_listeners"
        ) ?: return false
        return enabled.split(':').any { entry ->
            val cn = ComponentName.unflattenFromString(entry)
            cn != null && cn.packageName == context.packageName
        }
    }

    fun refreshAccess(context: Context) {
        val granted = isNotificationAccessEnabled(context)
        _hasAccess.value = granted
        if (granted) {
            runCatching {
                val manager = context.getSystemService(Context.MEDIA_SESSION_SERVICE) as MediaSessionManager
                val component = ComponentName(context, Qt43MediaListenerService::class.java)
                val sessions = manager.getActiveSessions(component)
                bindBestController(sessions)
            }
        } else {
            detachController()
            _nowPlaying.value = NowPlayingInfo()
        }
    }

    fun openNotificationAccessSettings(context: Context) {
        runCatching {
            val intent = Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        }
    }

    fun bindBestController(controllers: List<MediaController>?) {
        if (controllers.isNullOrEmpty()) {
            detachController()
            _nowPlaying.value = NowPlayingInfo()
            return
        }
        val preferred = controllers.firstOrNull {
            it.playbackState?.state == PlaybackState.STATE_PLAYING
        } ?: controllers.firstOrNull {
            it.playbackState?.state == PlaybackState.STATE_PAUSED ||
                it.playbackState?.state == PlaybackState.STATE_BUFFERING
        } ?: controllers.first()

        if (activeController?.sessionToken != preferred.sessionToken) {
            detachController()
            activeController = preferred
            runCatching { preferred.registerCallback(controllerCallback) }
        }
        pushUpdate(activeController)
    }

    fun detachController() {
        runCatching { activeController?.unregisterCallback(controllerCallback) }
        activeController = null
    }

    private fun pushUpdate(controller: MediaController?) {
        if (controller == null) {
            _nowPlaying.value = NowPlayingInfo()
            return
        }
        val meta = controller.metadata
        val pb = controller.playbackState
        val title = meta?.getString(MediaMetadata.METADATA_KEY_TITLE)
            ?: meta?.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE)
            ?: ""
        val artist = meta?.getString(MediaMetadata.METADATA_KEY_ARTIST)
            ?: meta?.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST)
            ?: meta?.getString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE)
            ?: ""
        val album = meta?.getString(MediaMetadata.METADATA_KEY_ALBUM) ?: ""
        val duration = meta?.getLong(MediaMetadata.METADATA_KEY_DURATION)?.coerceAtLeast(0L) ?: 0L
        val pos = pb?.position?.coerceAtLeast(0L) ?: 0L
        val lastElapsed = pb?.lastPositionUpdateTime?.takeIf { it > 0L } ?: SystemClock.elapsedRealtime()
        val isPlaying = pb?.state == PlaybackState.STATE_PLAYING || pb?.state == PlaybackState.STATE_BUFFERING

        val rawArt = meta?.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART)
            ?: meta?.getBitmap(MediaMetadata.METADATA_KEY_ART)
            ?: meta?.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON)
        val art = rawArt?.let { downscaleForUi(it, 320) }

        val signature = "$title|$artist|$album|${art?.width ?: 0}x${art?.height ?: 0}|${controller.packageName}"
        val seed = if (art == null) {
            lastArtworkSignature = null
            cachedSeedArgb = null
            null
        } else if (signature == lastArtworkSignature && cachedSeedArgb != null) {
            cachedSeedArgb
        } else {
            lastArtworkSignature = signature
            cachedSeedArgb = runCatching { extractVibrantSeedColor(art) }.getOrNull()
            cachedSeedArgb
        }

        _nowPlaying.value = NowPlayingInfo(
            hasActiveSession = title.isNotBlank() || art != null || pb != null,
            title = if (title.isNotBlank()) title else "Playing audio",
            artist = if (artist.isNotBlank()) artist else album,
            album = album,
            isPlaying = isPlaying,
            durationMs = duration,
            positionMs = pos,
            lastUpdateElapsedMs = lastElapsed,
            artwork = art,
            seedArgb = seed,
            sourcePackage = controller.packageName
        )
    }

    private fun downscaleForUi(src: Bitmap, maxDim: Int): Bitmap {
        val largest = max(src.width, src.height)
        if (largest <= maxDim || largest <= 0) return src
        val ratio = maxDim.toFloat() / largest.toFloat()
        val w = (src.width * ratio).roundToInt().coerceAtLeast(1)
        val h = (src.height * ratio).roundToInt().coerceAtLeast(1)
        return runCatching { Bitmap.createScaledBitmap(src, w, h, true) }.getOrDefault(src)
    }

    fun togglePlayPause() {
        val ctrl = activeController ?: return
        runCatching {
            val playing = ctrl.playbackState?.state == PlaybackState.STATE_PLAYING
            if (playing) ctrl.transportControls.pause() else ctrl.transportControls.play()
        }
    }

    fun skipNext() {
        runCatching { activeController?.transportControls?.skipToNext() }
    }

    fun skipPrevious() {
        runCatching { activeController?.transportControls?.skipToPrevious() }
    }

    fun seekTo(positionMs: Long) {
        val ctrl = activeController ?: return
        val current = _nowPlaying.value
        val clamped = if (current.durationMs > 0L) positionMs.coerceIn(0L, current.durationMs) else positionMs.coerceAtLeast(0L)
        runCatching { ctrl.transportControls.seekTo(clamped) }
        _nowPlaying.value = current.copy(
            positionMs = clamped,
            lastUpdateElapsedMs = SystemClock.elapsedRealtime()
        )
    }

    fun getMusicVolumeFraction(context: Context): Float {
        val am = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        val maxVol = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC).coerceAtLeast(1)
        return am.getStreamVolume(AudioManager.STREAM_MUSIC).toFloat() / maxVol.toFloat()
    }

    fun setMusicVolumeFraction(context: Context, fraction: Float) {
        val am = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        val maxVol = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC).coerceAtLeast(1)
        val target = (fraction.coerceIn(0f, 1f) * maxVol).roundToInt().coerceIn(0, maxVol)
        runCatching {
            am.setStreamVolume(AudioManager.STREAM_MUSIC, target, 0)
        }
    }
}

class Qt43MediaListenerService : NotificationListenerService() {
    private var sessionManager: MediaSessionManager? = null
    private val sessionsListener = MediaSessionManager.OnActiveSessionsChangedListener { list ->
        Qt43MediaHub.bindBestController(list)
    }

    override fun onListenerConnected() {
        super.onListenerConnected()
        Qt43MediaHub.refreshAccess(this)
        runCatching {
            val manager = getSystemService(Context.MEDIA_SESSION_SERVICE) as MediaSessionManager
            sessionManager = manager
            val component = ComponentName(this, Qt43MediaListenerService::class.java)
            manager.addOnActiveSessionsChangedListener(sessionsListener, component)
            Qt43MediaHub.bindBestController(manager.getActiveSessions(component))
        }
    }

    override fun onListenerDisconnected() {
        super.onListenerDisconnected()
        runCatching { sessionManager?.removeOnActiveSessionsChangedListener(sessionsListener) }
        Qt43MediaHub.detachController()
        Qt43MediaHub.refreshAccess(this)
    }

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        // Active media sessions are tracked via MediaSessionManager listener.
    }

    override fun onDestroy() {
        super.onDestroy()
        runCatching { sessionManager?.removeOnActiveSessionsChangedListener(sessionsListener) }
        Qt43MediaHub.detachController()
    }
}
