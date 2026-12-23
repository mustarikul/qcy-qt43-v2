package com.mustarikul.qcyqt43

import android.Manifest
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.media.AudioManager
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Album
import androidx.compose.material.icons.rounded.Bedtime
import androidx.compose.material.icons.rounded.Bluetooth
import androidx.compose.material.icons.rounded.BluetoothDisabled
import androidx.compose.material.icons.rounded.BrightnessAuto
import androidx.compose.material.icons.rounded.CenterFocusStrong
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.NotificationsActive
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.PowerSettingsNew
import androidx.compose.material.icons.rounded.RecordVoiceOver
import androidx.compose.material.icons.rounded.RestartAlt
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.SkipPrevious
import androidx.compose.material.icons.rounded.SportsEsports
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material.icons.rounded.TouchApp
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material.icons.rounded.VolumeOff
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.Typography
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.core.view.WindowCompat
import com.mustarikul.qcyqt43.ble.Qt43BleClient
import com.mustarikul.qcyqt43.media.NowPlayingInfo
import com.mustarikul.qcyqt43.media.Qt43MediaHub
import com.mustarikul.qcyqt43.protocol.EqPreset
import com.mustarikul.qcyqt43.protocol.GestureAction
import com.mustarikul.qcyqt43.protocol.GestureType
import com.mustarikul.qcyqt43.protocol.Qt43Protocol
import com.mustarikul.qcyqt43.protocol.Qt43State
import com.mustarikul.qcyqt43.ui.CutoutSticker
import com.mustarikul.qcyqt43.ui.DefaultExpressiveSeedArgb
import com.mustarikul.qcyqt43.ui.ExpressiveEqCurve
import com.mustarikul.qcyqt43.ui.ExpressiveModeTile
import com.mustarikul.qcyqt43.ui.ExpressiveMotion
import com.mustarikul.qcyqt43.ui.Qt43Haptic
import com.mustarikul.qcyqt43.ui.ScallopedBackdrop
import com.mustarikul.qcyqt43.ui.ThemePreference
import com.mustarikul.qcyqt43.ui.ThemePreferences
import com.mustarikul.qcyqt43.ui.WavyBatteryIndicator
import com.mustarikul.qcyqt43.ui.WavyMediaProgressBar
import com.mustarikul.qcyqt43.ui.buildExpressiveColorScheme
import com.mustarikul.qcyqt43.ui.rememberAnimatedColorScheme
import com.mustarikul.qcyqt43.ui.rememberQt43Haptics
import kotlinx.coroutines.delay
import kotlin.math.abs
import kotlin.math.roundToInt

private enum class AppDestination(val label: String, val icon: ImageVector) {
    HOME("Home", Icons.Rounded.Home),
    SOUND("Sound", Icons.Rounded.GraphicEq),
    CONTROLS("Controls", Icons.Rounded.TouchApp),
    DEVICE("Device", Icons.Rounded.Tune)
}

private fun presetSubtitle(preset: EqPreset): String = when (preset) {
    EqPreset.DEFAULT -> "Natural studio balance"
    EqPreset.POP -> "Lifted vocals & shimmer"
    EqPreset.HEAVY_BASS -> "Deep sub-bass punch"
    EqPreset.ROCK -> "Crisp guitars & drums"
    EqPreset.SOFT -> "Warm & relaxed highs"
    EqPreset.CLASSIC -> "Wide acoustic stage"
}

private fun presetPreviewCurve(preset: EqPreset): List<Int> = when (preset) {
    EqPreset.DEFAULT -> listOf(0, 0, 0, 0, 0, 0, 0, 0, 0, 0)
    EqPreset.POP -> listOf(2, 3, 1, 0, 1, 2, 3, 3, 2, 1)
    EqPreset.HEAVY_BASS -> listOf(2, -11, 0, -3, 2, 5, 7, -11, -8, 0)
    EqPreset.ROCK -> listOf(4, 3, 1, -1, -1, 1, 3, 4, 4, 3)
    EqPreset.SOFT -> listOf(1, 2, 2, 1, 0, -1, -1, -2, -2, -2)
    EqPreset.CLASSIC -> listOf(2, 2, 1, 0, 0, 1, 2, 3, 3, 2)
}

private fun formatDurationMs(ms: Long): String {
    val totalSec = (ms / 1000L).coerceAtLeast(0L)
    val m = totalSec / 60L
    val s = totalSec % 60L
    return "%d:%02d".format(m, s)
}

private val ExpressiveTypography = Typography(
    displaySmall = Typography().displaySmall.copy(
        fontWeight = FontWeight.Bold,
        letterSpacing = (-0.8).sp
    ),
    headlineLarge = Typography().headlineLarge.copy(
        fontWeight = FontWeight.Bold,
        letterSpacing = (-0.6).sp
    ),
    headlineMedium = Typography().headlineMedium.copy(
        fontWeight = FontWeight.Bold,
        letterSpacing = (-0.4).sp
    ),
    titleLarge = Typography().titleLarge.copy(
        fontWeight = FontWeight.SemiBold,
        letterSpacing = (-0.2).sp
    ),
    titleMedium = Typography().titleMedium.copy(
        fontWeight = FontWeight.SemiBold
    ),
    labelLarge = Typography().labelLarge.copy(
        fontWeight = FontWeight.SemiBold
    )
)

class MainActivity : ComponentActivity() {
    private lateinit var bleClient: Qt43BleClient

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        bleClient = Qt43BleClient(applicationContext)
        Qt43MediaHub.refreshAccess(this)

        setContent {
            val context = LocalContext.current
            var themePref by remember { mutableStateOf(ThemePreferences.loadThemeMode(context)) }
            var albumThemeSync by remember { mutableStateOf(ThemePreferences.loadAlbumSync(context)) }
            val mediaInfo by Qt43MediaHub.nowPlaying.collectAsState()
            val systemDark = isSystemInDarkTheme()

            val isDark = when (themePref) {
                ThemePreference.SYSTEM -> systemDark
                ThemePreference.LIGHT -> false
                ThemePreference.DARK -> true
            }

            // Keep system status/nav bar icon contrast synced to our Light/Dark toggle
            DisposableEffect(isDark) {
                val controller = WindowCompat.getInsetsController(window, window.decorView)
                controller.isAppearanceLightStatusBars = !isDark
                controller.isAppearanceLightNavigationBars = !isDark
                onDispose {}
            }

            val seedFromArt = if (albumThemeSync) mediaInfo.seedArgb else null
            val targetScheme = when {
                seedFromArt != null -> buildExpressiveColorScheme(seedFromArt, isDark)
                else -> {
                    val dynamic = runCatching {
                        if (isDark) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
                    }.getOrNull()
                    dynamic ?: buildExpressiveColorScheme(DefaultExpressiveSeedArgb, isDark)
                }
            }
            val colorScheme = rememberAnimatedColorScheme(targetScheme)

            MaterialTheme(
                colorScheme = colorScheme,
                typography = ExpressiveTypography
            ) {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    Qt43ExpressiveApp(
                        bleClient = bleClient,
                        themePref = themePref,
                        isDark = isDark,
                        albumThemeSync = albumThemeSync,
                        onSelectThemePref = { pref ->
                            themePref = pref
                            ThemePreferences.saveThemeMode(context, pref)
                        },
                        onQuickToggleDark = {
                            val next = if (isDark) ThemePreference.LIGHT else ThemePreference.DARK
                            themePref = next
                            ThemePreferences.saveThemeMode(context, next)
                        },
                        onToggleAlbumSync = { enabled ->
                            albumThemeSync = enabled
                            ThemePreferences.saveAlbumSync(context, enabled)
                        }
                    )
                }
            }
        }
    }

    override fun onResume() {
        super.onResume()
        Qt43MediaHub.refreshAccess(this)
    }

    override fun onDestroy() {
        super.onDestroy()
        bleClient.disconnect()
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun Qt43ExpressiveApp(
    bleClient: Qt43BleClient,
    themePref: ThemePreference,
    isDark: Boolean,
    albumThemeSync: Boolean,
    onSelectThemePref: (ThemePreference) -> Unit,
    onQuickToggleDark: () -> Unit,
    onToggleAlbumSync: (Boolean) -> Unit
) {
    val context = LocalContext.current
    val haptic = rememberQt43Haptics()
    val state by bleClient.state.collectAsState()
    val mediaInfo by Qt43MediaHub.nowPlaying.collectAsState()
    val hasMediaAccess by Qt43MediaHub.hasAccess.collectAsState()

    var currentTab by remember { mutableStateOf(AppDestination.HOME) }
    var mediaVolume by remember { mutableFloatStateOf(Qt43MediaHub.getMusicVolumeFraction(context)) }

    // Keep volume slider synchronized with hardware volume buttons
    DisposableEffect(context) {
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(ctx: Context?, intent: Intent?) {
                mediaVolume = Qt43MediaHub.getMusicVolumeFraction(context)
            }
        }
        val filter = IntentFilter("android.media.VOLUME_CHANGED_ACTION")
        ContextCompat.registerReceiver(context, receiver, filter, ContextCompat.RECEIVER_EXPORTED)
        onDispose { runCatching { context.unregisterReceiver(receiver) } }
    }

    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { result ->
        if (result.values.all { it }) {
            bleClient.startScanAndConnect()
        }
    }

    fun requestConnect() {
        haptic(Qt43Haptic.PRESS)
        val needed = listOf(Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT)
            .filter { ContextCompat.checkSelfPermission(context, it) != PackageManager.PERMISSION_GRANTED }
        if (needed.isEmpty()) {
            bleClient.startScanAndConnect()
        } else {
            permissionLauncher.launch(needed.toTypedArray())
        }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
        ) {
            // Compact Expressive Top Bar
            ExpressiveTopBar(
                title = when (currentTab) {
                    AppDestination.HOME -> state.deviceName
                    AppDestination.SOUND -> "Sound Studio"
                    AppDestination.CONTROLS -> "Touch Controls"
                    AppDestination.DEVICE -> "Device"
                },
                connected = state.connected,
                statusText = state.statusText,
                isDark = isDark,
                onToggleTheme = {
                    haptic(Qt43Haptic.TOGGLE)
                    onQuickToggleDark()
                },
                onConnectionClick = {
                    if (state.connected) {
                        haptic(Qt43Haptic.PRESS)
                        bleClient.disconnect()
                    } else {
                        requestConnect()
                    }
                }
            )

            // Main Adaptive Screen Content
            AnimatedContent(
                targetState = currentTab,
                transitionSpec = {
                    fadeIn(animationSpec = tween(220)) togetherWith fadeOut(animationSpec = tween(160))
                },
                modifier = Modifier.weight(1f),
                label = "tab_content"
            ) { tab ->
                when (tab) {
                    AppDestination.HOME -> HomeScreen(
                        state = state,
                        mediaInfo = mediaInfo,
                        hasMediaAccess = hasMediaAccess,
                        albumThemeSync = albumThemeSync,
                        mediaVolume = mediaVolume,
                        onConnectClick = { if (state.connected) bleClient.disconnect() else requestConnect() },
                        onOpenMediaAccess = {
                            haptic(Qt43Haptic.PRESS)
                            Qt43MediaHub.openNotificationAccessSettings(context)
                        },
                        onPlayPause = {
                            haptic(Qt43Haptic.PRESS)
                            Qt43MediaHub.togglePlayPause()
                        },
                        onSkipPrev = {
                            haptic(Qt43Haptic.TICK)
                            Qt43MediaHub.skipPrevious()
                        },
                        onSkipNext = {
                            haptic(Qt43Haptic.TICK)
                            Qt43MediaHub.skipNext()
                        },
                        onSeekTo = { positionMs ->
                            haptic(Qt43Haptic.TICK)
                            Qt43MediaHub.seekTo(positionMs)
                        },
                        onChangeVolume = { frac ->
                            mediaVolume = frac
                            Qt43MediaHub.setMusicVolumeFraction(context, frac)
                        },
                        onSelectPreset = { preset ->
                            haptic(Qt43Haptic.CONFIRM)
                            bleClient.selectPreset(preset)
                        },
                        onOpenSound = {
                            haptic(Qt43Haptic.TICK)
                            currentTab = AppDestination.SOUND
                        },
                        onToggleGameMode = {
                            haptic(Qt43Haptic.TOGGLE)
                            bleClient.setGameMode(!state.gameMode)
                        },
                        onToggleSleepMode = {
                            haptic(Qt43Haptic.TOGGLE)
                            bleClient.setSleepMode(!state.sleepMode)
                        }
                    )

                    AppDestination.SOUND -> SoundScreen(
                        state = state,
                        haptic = haptic,
                        onSelectPreset = { bleClient.selectPreset(it) },
                        onSetCustomEq = { bleClient.setCustomEq(it) },
                        onSetBalance = { bleClient.setBalance(it) }
                    )

                    AppDestination.CONTROLS -> ControlsScreen(
                        state = state,
                        haptic = haptic,
                        onSetGesture = { side, type, action ->
                            bleClient.setGesture(side, type, action)
                        }
                    )

                    AppDestination.DEVICE -> DeviceScreen(
                        state = state,
                        themePref = themePref,
                        albumThemeSync = albumThemeSync,
                        hasMediaAccess = hasMediaAccess,
                        haptic = haptic,
                        onSelectThemePref = onSelectThemePref,
                        onToggleAlbumSync = onToggleAlbumSync,
                        onOpenMediaAccess = { Qt43MediaHub.openNotificationAccessSettings(context) },
                        onToggleSleepMode = { bleClient.setSleepMode(!state.sleepMode) },
                        onSetPromptVolume = { bleClient.setPromptVolume(it) },
                        onSetAutoPowerOff = { bleClient.setAutoPowerOff(it) },
                        onPowerOff = { bleClient.powerOff() }
                    )
                }
            }
        }

        // Original Floating Expressive Pill Navigation Dock
        FloatingExpressiveNavDock(
            current = currentTab,
            onSelect = { dest ->
                if (dest != currentTab) {
                    haptic(Qt43Haptic.TICK)
                    currentTab = dest
                }
            },
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .padding(horizontal = 20.dp, vertical = 14.dp)
        )
    }
}

@Composable
private fun ExpressiveTopBar(
    title: String,
    connected: Boolean,
    statusText: String,
    isDark: Boolean,
    onToggleTheme: () -> Unit,
    onConnectionClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 20.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = MaterialTheme.typography.headlineMedium,
                color = MaterialTheme.colorScheme.onBackground,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                modifier = Modifier.padding(top = 2.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(8.dp)
                        .clip(CircleShape)
                        .background(
                            if (connected) MaterialTheme.colorScheme.primary
                            else MaterialTheme.colorScheme.outlineVariant
                        )
                )
                Text(
                    text = if (connected) "Connected" else statusText,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }

        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Surface(
                onClick = onToggleTheme,
                shape = CircleShape,
                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                modifier = Modifier.size(44.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = if (isDark) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
                        contentDescription = if (isDark) "Switch to light mode" else "Switch to dark mode",
                        tint = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }

            Surface(
                onClick = onConnectionClick,
                shape = CircleShape,
                color = if (connected) MaterialTheme.colorScheme.primaryContainer
                else MaterialTheme.colorScheme.surfaceContainerHigh,
                modifier = Modifier.size(44.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = if (connected) Icons.Rounded.Bluetooth else Icons.Rounded.BluetoothDisabled,
                        contentDescription = if (connected) "Disconnect earbuds" else "Connect earbuds",
                        tint = if (connected) MaterialTheme.colorScheme.onPrimaryContainer
                        else MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun FloatingExpressiveNavDock(
    current: AppDestination,
    onSelect: (AppDestination) -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = CircleShape,
        color = MaterialTheme.colorScheme.surfaceContainerHigh.copy(alpha = 0.96f),
        shadowElevation = 6.dp,
        tonalElevation = 3.dp
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp, vertical = 7.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            AppDestination.entries.forEach { dest ->
                val selected = dest == current
                val bg by animateColorAsState(
                    targetValue = if (selected) MaterialTheme.colorScheme.primaryContainer else Color.Transparent,
                    animationSpec = tween(220),
                    label = "nav_bg"
                )
                val fg by animateColorAsState(
                    targetValue = if (selected) MaterialTheme.colorScheme.onPrimaryContainer
                    else MaterialTheme.colorScheme.onSurfaceVariant,
                    animationSpec = tween(220),
                    label = "nav_fg"
                )
                val scale by animateFloatAsState(
                    targetValue = if (selected) 1.0f else 0.95f,
                    animationSpec = ExpressiveMotion.SpatialFast,
                    label = "nav_scale"
                )

                Row(
                    modifier = Modifier
                        .scale(scale)
                        .clip(CircleShape)
                        .background(bg)
                        .clickable(
                            interactionSource = remember { MutableInteractionSource() },
                            indication = null
                        ) { onSelect(dest) }
                        .padding(
                            horizontal = if (selected) 16.dp else 12.dp,
                            vertical = 10.dp
                        ),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        imageVector = dest.icon,
                        contentDescription = dest.label,
                        tint = fg,
                        modifier = Modifier.size(21.dp)
                    )
                    if (selected) {
                        Text(
                            text = dest.label,
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = fg,
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun HomeScreen(
    state: Qt43State,
    mediaInfo: NowPlayingInfo,
    hasMediaAccess: Boolean,
    albumThemeSync: Boolean,
    mediaVolume: Float,
    onConnectClick: () -> Unit,
    onOpenMediaAccess: () -> Unit,
    onPlayPause: () -> Unit,
    onSkipPrev: () -> Unit,
    onSkipNext: () -> Unit,
    onSeekTo: (Long) -> Unit,
    onChangeVolume: (Float) -> Unit,
    onSelectPreset: (EqPreset) -> Unit,
    onOpenSound: () -> Unit,
    onToggleGameMode: () -> Unit,
    onToggleSleepMode: () -> Unit
) {
    val activePresetName = EqPreset.fromId(state.eqPresetId)?.label
        ?: if (state.eqPresetId == 0xFF) "Custom EQ" else "Default"

    val infiniteTransition = rememberInfiniteTransition(label = "hero_float")
    val bobOffset by infiniteTransition.animateFloat(
        initialValue = -4f,
        targetValue = 4f,
        animationSpec = infiniteRepeatable(
            animation = tween(2600, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "bob_y"
    )

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // 1. In-case ONLY Expressive Hero Stage (No view tabs, transparent cutout + dynamic Material border)
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(34.dp),
                color = MaterialTheme.colorScheme.surfaceContainerLow
            ) {
                Box(modifier = Modifier.fillMaxWidth()) {
                    ScallopedBackdrop(
                        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.55f),
                        modifier = Modifier
                            .size(210.dp)
                            .align(Alignment.TopEnd)
                            .offset(x = 46.dp, y = (-40).dp),
                        lobes = 10,
                        depth = 0.08f
                    )

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 22.dp, vertical = 20.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Text(
                                text = if (state.connected) "Ready to listen" else "Not connected",
                                style = MaterialTheme.typography.titleLarge,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = if (state.connected) {
                                    "EQ · $activePresetName" + if (state.gameMode) " · Low latency" else ""
                                } else {
                                    "Open the case or tap connect to sync your earbuds."
                                },
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )

                            Spacer(modifier = Modifier.height(2.dp))

                            Button(
                                onClick = onConnectClick,
                                shape = CircleShape,
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (state.connected) MaterialTheme.colorScheme.surfaceContainerHighest
                                    else MaterialTheme.colorScheme.primary,
                                    contentColor = if (state.connected) MaterialTheme.colorScheme.onSurface
                                    else MaterialTheme.colorScheme.onPrimary
                                ),
                                contentPadding = PaddingValues(horizontal = 20.dp, vertical = 11.dp)
                            ) {
                                Icon(
                                    imageVector = if (state.connected) Icons.Rounded.BluetoothDisabled else Icons.Rounded.Bluetooth,
                                    contentDescription = null,
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(text = if (state.connected) "Disconnect" else "Connect")
                            }
                        }

                        CutoutSticker(
                            imageRes = R.drawable.qt43_hero_open,
                            outlineRes = R.drawable.qt43_hero_open_outline,
                            outlineColor = MaterialTheme.colorScheme.primaryContainer,
                            contentDescription = "QCY Buds QT43 open charging case",
                            alpha = if (state.connected) 1f else 0.72f,
                            modifier = Modifier
                                .width(134.dp)
                                .aspectRatio(536f / 760f)
                                .offset(y = if (state.connected) bobOffset.dp else 0.dp)
                        )
                    }
                }
            }
        }

        // 2. Live Now Playing Media Pill with Album Art Dynamic Theming, Seeking & Volume Slider
        item {
            NowPlayingMediaPill(
                mediaInfo = mediaInfo,
                hasMediaAccess = hasMediaAccess,
                albumThemeSync = albumThemeSync,
                volume = mediaVolume,
                onOpenMediaAccess = onOpenMediaAccess,
                onPlayPause = onPlayPause,
                onSkipPrev = onSkipPrev,
                onSkipNext = onSkipNext,
                onSeekTo = onSeekTo,
                onChangeVolume = onChangeVolume
            )
        }

        // 3. 2-Column Left & Right Earbud Battery Cards ONLY (NO Case Battery — QT43 doesn't report it!)
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                EarbudBatteryCard(
                    label = "Left",
                    percent = state.batteryLeft,
                    imageRes = R.drawable.qt43_bud_left,
                    outlineRes = R.drawable.qt43_bud_left_outline,
                    modifier = Modifier.weight(1f)
                )
                EarbudBatteryCard(
                    label = "Right",
                    percent = state.batteryRight,
                    imageRes = R.drawable.qt43_bud_right,
                    outlineRes = R.drawable.qt43_bud_right_outline,
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // 4. Direct 6 Fixed EQ Preset Buttons on Home (3×2 Expressive Grid)
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(28.dp),
                color = MaterialTheme.colorScheme.surfaceContainerLow
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Sound presets",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        TextButton(
                            onClick = onOpenSound,
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 2.dp)
                        ) {
                            Text(
                                text = "Custom EQ",
                                style = MaterialTheme.typography.labelMedium
                            )
                            Icon(
                                imageVector = Icons.Rounded.ChevronRight,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp)
                            )
                        }
                    }

                    val presetRows = EqPreset.entries.chunked(3)
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        presetRows.forEach { rowPresets ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                rowPresets.forEach { preset ->
                                    val selected = state.eqPresetId == preset.id
                                    val corner by animateDpAsState(
                                        targetValue = if (selected) 24.dp else 14.dp,
                                        animationSpec = spring(dampingRatio = 0.65f, stiffness = 460f),
                                        label = "home_preset_corner"
                                    )
                                    Surface(
                                        onClick = { onSelectPreset(preset) },
                                        enabled = state.connected,
                                        shape = RoundedCornerShape(corner),
                                        color = if (selected) MaterialTheme.colorScheme.primaryContainer
                                        else MaterialTheme.colorScheme.surfaceContainerHigh,
                                        modifier = Modifier.weight(1f)
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .padding(horizontal = 6.dp, vertical = 13.dp),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text(
                                                text = preset.label,
                                                style = MaterialTheme.typography.labelMedium,
                                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                                color = if (selected) MaterialTheme.colorScheme.onPrimaryContainer
                                                else MaterialTheme.colorScheme.onSurface.copy(alpha = if (state.connected) 1f else 0.5f),
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                CompactModeChip(
                    title = "Game mode",
                    subtitle = if (state.gameMode) "Low latency" else "Standard",
                    active = state.gameMode,
                    enabled = state.connected,
                    icon = Icons.Rounded.SportsEsports,
                    onClick = onToggleGameMode,
                    modifier = Modifier.weight(1f)
                )
                CompactModeChip(
                    title = "Sleep mode",
                    subtitle = if (state.sleepMode) "Touch locked" else "Active",
                    active = state.sleepMode,
                    enabled = state.connected,
                    icon = Icons.Rounded.Bedtime,
                    onClick = onToggleSleepMode,
                    modifier = Modifier.weight(1f)
                )
            }
        }
    }
}

@Composable
private fun NowPlayingMediaPill(
    mediaInfo: NowPlayingInfo,
    hasMediaAccess: Boolean,
    albumThemeSync: Boolean,
    volume: Float,
    onOpenMediaAccess: () -> Unit,
    onPlayPause: () -> Unit,
    onSkipPrev: () -> Unit,
    onSkipNext: () -> Unit,
    onSeekTo: (Long) -> Unit,
    onChangeVolume: (Float) -> Unit
) {
    var nowElapsed by remember { mutableLongStateOf(android.os.SystemClock.elapsedRealtime()) }
    var scrubFraction by remember { mutableStateOf<Float?>(null) }
    LaunchedEffect(mediaInfo.isPlaying, mediaInfo.positionMs, mediaInfo.lastUpdateElapsedMs) {
        while (mediaInfo.isPlaying) {
            nowElapsed = android.os.SystemClock.elapsedRealtime()
            delay(500L)
        }
        nowElapsed = android.os.SystemClock.elapsedRealtime()
    }

    val spin = rememberInfiniteTransition(label = "disc_spin")
    val discAngle by spin.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(9000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "disc_angle"
    )

    val playButtonCorner by animateDpAsState(
        targetValue = if (mediaInfo.isPlaying) 20.dp else 32.dp,
        animationSpec = spring(dampingRatio = 0.62f, stiffness = 460f),
        label = "play_morph"
    )

    val posMs = mediaInfo.currentPositionMs(nowElapsed)
    val progress = if (mediaInfo.durationMs > 0L) (posMs.toFloat() / mediaInfo.durationMs.toFloat()).coerceIn(0f, 1f) else 0f

    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(32.dp),
        color = MaterialTheme.colorScheme.primaryContainer
    ) {
        Box(modifier = Modifier.fillMaxWidth()) {
            // Subtle tonal artwork wash across background
            if (mediaInfo.artwork != null) {
                Image(
                    bitmap = mediaInfo.artwork.asImageBitmap(),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .matchParentSize()
                        .alpha(0.16f)
                )
            }

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.72f),
                                MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.90f)
                            )
                        )
                    )
                    .padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(64.dp)
                            .clip(RoundedCornerShape(18.dp))
                            .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.18f)),
                        contentAlignment = Alignment.Center
                    ) {
                        if (mediaInfo.artwork != null) {
                            Image(
                                bitmap = mediaInfo.artwork.asImageBitmap(),
                                contentDescription = mediaInfo.title,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxSize()
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Rounded.Album,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.onPrimaryContainer,
                                modifier = Modifier
                                    .size(30.dp)
                                    .rotate(if (mediaInfo.isPlaying) discAngle else 0f)
                            )
                        }
                    }

                    Column(modifier = Modifier.weight(1f)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Album,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.76f),
                                modifier = Modifier
                                    .size(13.dp)
                                    .rotate(if (mediaInfo.isPlaying) discAngle else 0f)
                            )
                            Text(
                                text = when {
                                    !hasMediaAccess -> "Live media & color sync"
                                    mediaInfo.hasActiveSession && albumThemeSync && mediaInfo.seedArgb != null -> "Theme synced to artwork"
                                    mediaInfo.hasActiveSession -> "Now playing"
                                    else -> "Ready for music"
                                },
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.76f)
                            )
                        }
                        Text(
                            text = when {
                                !hasMediaAccess -> "Enable media access"
                                mediaInfo.hasActiveSession -> mediaInfo.title
                                else -> "Nothing playing yet"
                            },
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = when {
                                !hasMediaAccess -> "Show active songs & adapt theme colors"
                                mediaInfo.hasActiveSession -> mediaInfo.artist.ifBlank { "Media session" }
                                else -> "Play a track to colorize QT43"
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.78f),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }

                if (!hasMediaAccess) {
                    FilledTonalButton(
                        onClick = onOpenMediaAccess,
                        shape = CircleShape,
                        colors = ButtonDefaults.filledTonalButtonColors(
                            containerColor = MaterialTheme.colorScheme.primary,
                            contentColor = MaterialTheme.colorScheme.onPrimary
                        ),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.NotificationsActive,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(text = "Allow notification access")
                    }
                } else if (mediaInfo.hasActiveSession) {
                    val displayedPosMs = scrubFraction?.let { (it * mediaInfo.durationMs).toLong() } ?: posMs
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        WavyMediaProgressBar(
                            progress = progress,
                            isPlaying = mediaInfo.isPlaying,
                            activeColor = MaterialTheme.colorScheme.primary,
                            trackColor = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.22f),
                            seekEnabled = mediaInfo.durationMs > 0L,
                            onScrubFraction = { scrubFraction = it },
                            onSeekCommit = { frac ->
                                if (mediaInfo.durationMs > 0L) {
                                    onSeekTo((frac * mediaInfo.durationMs).toLong())
                                }
                            }
                        )
                        if (mediaInfo.durationMs > 0L) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(
                                    text = formatDurationMs(displayedPosMs),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.78f)
                                )
                                Text(
                                    text = formatDurationMs(mediaInfo.durationMs),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.74f)
                                )
                            }
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(
                            onClick = onSkipPrev,
                            shape = CircleShape,
                            color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.12f),
                            modifier = Modifier.size(46.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = Icons.Rounded.SkipPrevious,
                                    contentDescription = "Previous track",
                                    tint = MaterialTheme.colorScheme.onPrimaryContainer
                                )
                            }
                        }
                        Spacer(modifier = Modifier.width(14.dp))
                        Surface(
                            onClick = onPlayPause,
                            shape = RoundedCornerShape(playButtonCorner),
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier
                                .width(78.dp)
                                .height(54.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = if (mediaInfo.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                                    contentDescription = if (mediaInfo.isPlaying) "Pause" else "Play",
                                    tint = MaterialTheme.colorScheme.onPrimary,
                                    modifier = Modifier.size(30.dp)
                                )
                            }
                        }
                        Spacer(modifier = Modifier.width(14.dp))
                        Surface(
                            onClick = onSkipNext,
                            shape = CircleShape,
                            color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.12f),
                            modifier = Modifier.size(46.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = Icons.Rounded.SkipNext,
                                    contentDescription = "Next track",
                                    tint = MaterialTheme.colorScheme.onPrimaryContainer
                                )
                            }
                        }
                    }
                }

                // Inline Media Volume Control
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    IconButton(
                        onClick = { onChangeVolume(if (volume > 0.01f) 0f else 0.55f) },
                        modifier = Modifier.size(34.dp)
                    ) {
                        Icon(
                            imageVector = if (volume <= 0.01f) Icons.Rounded.VolumeOff else Icons.Rounded.VolumeUp,
                            contentDescription = "Toggle mute",
                            tint = MaterialTheme.colorScheme.onPrimaryContainer,
                            modifier = Modifier.size(19.dp)
                        )
                    }
                    Slider(
                        value = volume,
                        onValueChange = onChangeVolume,
                        modifier = Modifier.weight(1f),
                        colors = SliderDefaults.colors(
                            thumbColor = MaterialTheme.colorScheme.primary,
                            activeTrackColor = MaterialTheme.colorScheme.primary,
                            inactiveTrackColor = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.22f)
                        )
                    )
                    Text(
                        text = "${(volume * 100f).roundToInt()}%",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onPrimaryContainer,
                        modifier = Modifier.width(38.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun EarbudBatteryCard(
    label: String,
    percent: Int?,
    imageRes: Int,
    outlineRes: Int,
    modifier: Modifier = Modifier
) {
    val isLow = percent != null && percent <= 20
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(28.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                CutoutSticker(
                    imageRes = imageRes,
                    outlineRes = outlineRes,
                    outlineColor = if (isLow) MaterialTheme.colorScheme.errorContainer
                    else MaterialTheme.colorScheme.primaryContainer,
                    contentDescription = "$label earbud",
                    alpha = if (percent != null) 1f else 0.45f,
                    modifier = Modifier
                        .size(width = 50.dp, height = 66.dp)
                )

                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        text = label,
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Text(
                        text = percent?.let { "$it%" } ?: "—",
                        style = MaterialTheme.typography.headlineMedium,
                        fontWeight = FontWeight.Bold,
                        color = if (isLow) MaterialTheme.colorScheme.error
                        else MaterialTheme.colorScheme.onSurface
                    )
                }
            }

            WavyBatteryIndicator(percent = percent)
        }
    }
}

@Composable
private fun CompactModeChip(
    title: String,
    subtitle: String,
    active: Boolean,
    enabled: Boolean,
    icon: ImageVector,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val corner by animateDpAsState(
        targetValue = if (active) 28.dp else 20.dp,
        animationSpec = spring(dampingRatio = 0.65f, stiffness = 460f),
        label = "chip_corner"
    )
    Surface(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier,
        shape = RoundedCornerShape(corner),
        color = if (active) MaterialTheme.colorScheme.primaryContainer
        else MaterialTheme.colorScheme.surfaceContainerLow
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(if (active) CircleShape else RoundedCornerShape(14.dp))
                        .background(
                            if (active) MaterialTheme.colorScheme.primary
                            else MaterialTheme.colorScheme.surfaceContainerHighest
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = if (active) MaterialTheme.colorScheme.onPrimary
                        else MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(20.dp)
                    )
                }
                Text(
                    text = if (active) "On" else "Off",
                    style = MaterialTheme.typography.labelMedium,
                    color = if (active) MaterialTheme.colorScheme.primary
                    else MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = if (enabled) 1f else 0.45f)
                )
            }
            Column {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = if (active) MaterialTheme.colorScheme.onPrimaryContainer
                    else MaterialTheme.colorScheme.onSurface.copy(alpha = if (enabled) 1f else 0.55f)
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = if (active) MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.78f)
                    else MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = if (enabled) 1f else 0.45f)
                )
            }
        }
    }
}

@Composable
private fun SoundScreen(
    state: Qt43State,
    haptic: (Qt43Haptic) -> Unit,
    onSelectPreset: (EqPreset) -> Unit,
    onSetCustomEq: (List<Int>) -> Unit,
    onSetBalance: (Int) -> Unit
) {
    val activePreset = EqPreset.fromId(state.eqPresetId)
    val curveGains = if (activePreset != null) presetPreviewCurve(activePreset) else state.eqGains
    var draftGains by remember(state.eqGains, state.eqPresetId) {
        mutableStateOf(state.eqGains.map { it.coerceIn(-6, 6) })
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Response Curve Hero Card
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(30.dp),
                color = MaterialTheme.colorScheme.surfaceContainerLow
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text(
                                text = activePreset?.label ?: "Custom EQ",
                                style = MaterialTheme.typography.titleLarge,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = activePreset?.let(::presetSubtitle) ?: "Personal 10-band curve",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        FilledTonalButton(
                            onClick = {
                                haptic(Qt43Haptic.PRESS)
                                onSelectPreset(EqPreset.DEFAULT)
                            },
                            enabled = state.connected,
                            shape = CircleShape,
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
                        ) {
                            Icon(Icons.Rounded.RestartAlt, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Reset")
                        }
                    }

                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(22.dp))
                            .background(MaterialTheme.colorScheme.surfaceContainer)
                            .padding(vertical = 8.dp)
                    ) {
                        ExpressiveEqCurve(
                            gains = curveGains,
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(148.dp)
                        )
                    }
                }
            }
        }

        // Clean 2-Column Presets (ZERO DSP 0x0X strings!)
        item {
            Text(
                text = "Presets",
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.onBackground,
                modifier = Modifier.padding(horizontal = 4.dp)
            )
        }

        val rows = EqPreset.entries.chunked(2)
        items(rows.size) { rowIndex ->
            val pair = rows[rowIndex]
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                pair.forEach { preset ->
                    val selected = state.eqPresetId == preset.id
                    Surface(
                        onClick = {
                            haptic(Qt43Haptic.CONFIRM)
                            onSelectPreset(preset)
                        },
                        enabled = state.connected,
                        shape = RoundedCornerShape(if (selected) 26.dp else 18.dp),
                        color = if (selected) MaterialTheme.colorScheme.primaryContainer
                        else MaterialTheme.colorScheme.surfaceContainerLow,
                        modifier = Modifier.weight(1f)
                    ) {
                        Column(
                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text(
                                text = preset.label,
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.SemiBold,
                                color = if (selected) MaterialTheme.colorScheme.onPrimaryContainer
                                else MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = presetSubtitle(preset),
                                style = MaterialTheme.typography.bodySmall,
                                color = if (selected) MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.78f)
                                else MaterialTheme.colorScheme.onSurfaceVariant,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                }
            }
        }

        // 10-Band Custom Equalizer
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(28.dp),
                color = MaterialTheme.colorScheme.surfaceContainerLow
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Custom equalizer",
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "±6 dB",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }

                    Qt43Protocol.EQ_FREQS.forEachIndexed { index, freq ->
                        val gain = draftGains.getOrElse(index) { 0 }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Text(
                                text = freq,
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.width(34.dp)
                            )
                            Slider(
                                value = gain.toFloat(),
                                onValueChange = { value ->
                                    val snapped = value.roundToInt().coerceIn(-6, 6)
                                    if (snapped != gain) {
                                        haptic(Qt43Haptic.TICK)
                                        draftGains = draftGains.toMutableList().apply {
                                            if (index < size) this[index] = snapped
                                        }
                                    }
                                },
                                onValueChangeFinished = {
                                    onSetCustomEq(draftGains)
                                },
                                valueRange = -6f..6f,
                                steps = 11,
                                enabled = state.connected,
                                modifier = Modifier.weight(1f)
                            )
                            Text(
                                text = if (gain > 0) "+$gain" else "$gain",
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.width(26.dp)
                            )
                        }
                    }
                }
            }
        }

        // L / R Channel Balance
        item {
            val offset = state.balance - 50
            val balanceText = when {
                offset == 0 -> "Centered"
                offset < 0 -> "Left ${abs(offset)}%"
                else -> "Right $offset%"
            }
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(28.dp),
                color = MaterialTheme.colorScheme.surfaceContainerLow
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.CenterFocusStrong,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(19.dp)
                            )
                            Text(
                                text = "Channel balance",
                                style = MaterialTheme.typography.titleMedium,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                        TextButton(
                            onClick = {
                                haptic(Qt43Haptic.TICK)
                                onSetBalance(50)
                            },
                            enabled = state.connected
                        ) {
                            Text(balanceText)
                        }
                    }
                    Slider(
                        value = state.balance.toFloat(),
                        onValueChange = { onSetBalance(it.roundToInt()) },
                        valueRange = 0f..100f,
                        enabled = state.connected
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Left", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text("Center", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text("Right", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ControlsScreen(
    state: Qt43State,
    haptic: (Qt43Haptic) -> Unit,
    onSetGesture: (Int, Int, Int) -> Unit
) {
    var selectedSide by remember { mutableIntStateOf(1) } // 1 = Left, 2 = Right
    var editingGesture by remember { mutableStateOf<GestureType?>(null) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Side-by-side Tactile L/R Cutout Selector (NO white boxes, ZERO scaleX flipping!)
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                EarbudSelectCard(
                    label = "Left bud",
                    selected = selectedSide == 1,
                    imageRes = R.drawable.qt43_bud_left,
                    outlineRes = R.drawable.qt43_bud_left_outline,
                    onClick = {
                        haptic(Qt43Haptic.TICK)
                        selectedSide = 1
                    },
                    modifier = Modifier.weight(1f)
                )
                EarbudSelectCard(
                    label = "Right bud",
                    selected = selectedSide == 2,
                    imageRes = R.drawable.qt43_bud_right,
                    outlineRes = R.drawable.qt43_bud_right_outline,
                    onClick = {
                        haptic(Qt43Haptic.TICK)
                        selectedSide = 2
                    },
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // Gesture Action Cards
        items(GestureType.entries.size) { idx ->
            val gesture = GestureType.entries[idx]
            val currentAction = GestureAction.fromId(state.gestures[selectedSide to gesture.id] ?: 0)
            Surface(
                onClick = {
                    haptic(Qt43Haptic.PRESS)
                    editingGesture = gesture
                },
                enabled = state.connected,
                shape = RoundedCornerShape(24.dp),
                color = MaterialTheme.colorScheme.surfaceContainerLow,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp, vertical = 18.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            text = gesture.label,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = if (selectedSide == 1) "Left stem sensor" else "Right stem sensor",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = currentAction.label,
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Icon(
                            imageVector = Icons.Rounded.ChevronRight,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
    }

    editingGesture?.let { gesture ->
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        val currentActionId = state.gestures[selectedSide to gesture.id] ?: 0
        ModalBottomSheet(
            onDismissRequest = { editingGesture = null },
            sheetState = sheetState,
            containerColor = MaterialTheme.colorScheme.surfaceContainerLow
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 28.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text(
                    text = "${if (selectedSide == 1) "Left" else "Right"} · ${gesture.label}",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(modifier = Modifier.height(4.dp))
                GestureAction.entries.forEach { action ->
                    val chosen = action.id == currentActionId
                    Surface(
                        onClick = {
                            haptic(Qt43Haptic.CONFIRM)
                            onSetGesture(selectedSide, gesture.id, action.id)
                            editingGesture = null
                        },
                        shape = RoundedCornerShape(18.dp),
                        color = if (chosen) MaterialTheme.colorScheme.primaryContainer
                        else MaterialTheme.colorScheme.surfaceContainer,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = action.label,
                            style = MaterialTheme.typography.bodyLarge,
                            fontWeight = if (chosen) FontWeight.SemiBold else FontWeight.Normal,
                            color = if (chosen) MaterialTheme.colorScheme.onPrimaryContainer
                            else MaterialTheme.colorScheme.onSurface,
                            modifier = Modifier.padding(horizontal = 18.dp, vertical = 14.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun EarbudSelectCard(
    label: String,
    selected: Boolean,
    imageRes: Int,
    outlineRes: Int,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val corner by animateDpAsState(
        targetValue = if (selected) 32.dp else 22.dp,
        animationSpec = spring(dampingRatio = 0.66f, stiffness = 420f),
        label = "bud_corner"
    )
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(corner),
        color = if (selected) MaterialTheme.colorScheme.primaryContainer
        else MaterialTheme.colorScheme.surfaceContainerLow,
        modifier = modifier.then(
            if (selected) Modifier.border(2.dp, MaterialTheme.colorScheme.primary, RoundedCornerShape(corner))
            else Modifier
        )
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 18.dp, horizontal = 12.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            CutoutSticker(
                imageRes = imageRes,
                outlineRes = outlineRes,
                outlineColor = if (selected) MaterialTheme.colorScheme.primary
                else MaterialTheme.colorScheme.primaryContainer,
                contentDescription = label,
                modifier = Modifier
                    .height(104.dp)
                    .aspectRatio(371f / 520f)
            )
            Text(
                text = label,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.SemiBold,
                color = if (selected) MaterialTheme.colorScheme.onPrimaryContainer
                else MaterialTheme.colorScheme.onSurface
            )
        }
    }
}

@Composable
private fun DeviceScreen(
    state: Qt43State,
    themePref: ThemePreference,
    albumThemeSync: Boolean,
    hasMediaAccess: Boolean,
    haptic: (Qt43Haptic) -> Unit,
    onSelectThemePref: (ThemePreference) -> Unit,
    onToggleAlbumSync: (Boolean) -> Unit,
    onOpenMediaAccess: () -> Unit,
    onToggleSleepMode: () -> Unit,
    onSetPromptVolume: (Int) -> Unit,
    onSetAutoPowerOff: (Int) -> Unit,
    onPowerOff: () -> Unit
) {
    var confirmPowerOff by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Appearance & Album Art Theme Sync Card
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(30.dp),
                color = MaterialTheme.colorScheme.surfaceContainerLow
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(MaterialTheme.colorScheme.primaryContainer),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Palette,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.onPrimaryContainer,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                        Text(
                            text = "Appearance",
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }

                    // Light / Dark / System Segmented Pill
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(CircleShape)
                            .background(MaterialTheme.colorScheme.surfaceContainerHigh)
                            .padding(4.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        ThemePreference.entries.forEach { pref ->
                            val active = pref == themePref
                            val icon = when (pref) {
                                ThemePreference.LIGHT -> Icons.Rounded.LightMode
                                ThemePreference.DARK -> Icons.Rounded.DarkMode
                                ThemePreference.SYSTEM -> Icons.Rounded.BrightnessAuto
                            }
                            Row(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(CircleShape)
                                    .background(
                                        if (active) MaterialTheme.colorScheme.primaryContainer
                                        else Color.Transparent
                                    )
                                    .clickable {
                                        haptic(Qt43Haptic.TICK)
                                        onSelectThemePref(pref)
                                    }
                                    .padding(vertical = 10.dp),
                                horizontalArrangement = Arrangement.Center,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = icon,
                                    contentDescription = null,
                                    tint = if (active) MaterialTheme.colorScheme.onPrimaryContainer
                                    else MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(16.dp)
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = pref.label,
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.SemiBold,
                                    color = if (active) MaterialTheme.colorScheme.onPrimaryContainer
                                    else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }

                    HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.45f))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Album art colors",
                                style = MaterialTheme.typography.titleSmall,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = if (hasMediaAccess) "Tint the app using the playing song cover"
                                else "Needs notification access to read music artwork",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Switch(
                            checked = albumThemeSync,
                            onCheckedChange = {
                                haptic(Qt43Haptic.TOGGLE)
                                onToggleAlbumSync(it)
                            }
                        )
                    }

                    if (!hasMediaAccess) {
                        FilledTonalButton(
                            onClick = {
                                haptic(Qt43Haptic.PRESS)
                                onOpenMediaAccess()
                            },
                            shape = CircleShape,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Icon(Icons.Rounded.NotificationsActive, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Enable notification access")
                        }
                    }
                }
            }
        }

        // Sleep mode tile
        item {
            ExpressiveModeTile(
                title = "Sleep mode",
                subtitle = if (state.sleepMode) "Accidental touch gestures disabled" else "All stem gestures active",
                active = state.sleepMode,
                enabled = state.connected,
                icon = Icons.Rounded.Bedtime,
                onClick = {
                    haptic(Qt43Haptic.TOGGLE)
                    onToggleSleepMode()
                }
            )
        }

        // Prompt volume
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(28.dp),
                color = MaterialTheme.colorScheme.surfaceContainerLow
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(Icons.Rounded.RecordVoiceOver, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                            Text("Prompt volume", style = MaterialTheme.typography.titleMedium)
                        }
                        Text(
                            text = "${state.promptVolume} / 16",
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                    Slider(
                        value = state.promptVolume.toFloat(),
                        onValueChange = { onSetPromptVolume(it.roundToInt()) },
                        valueRange = 0f..16f,
                        steps = 15,
                        enabled = state.connected
                    )
                }
            }
        }

        // Timed Power Off
        item {
            val options = listOf(0 to "Off", 15 to "15m", 30 to "30m", 60 to "60m", 90 to "90m")
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(28.dp),
                color = MaterialTheme.colorScheme.surfaceContainerLow
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(Icons.Rounded.Timer, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                        Text("Timed power off", style = MaterialTheme.typography.titleMedium)
                    }
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(CircleShape)
                            .background(MaterialTheme.colorScheme.surfaceContainerHigh)
                            .padding(4.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        options.forEach { (mins, label) ->
                            val selected = state.autoPowerOffMinutes == mins
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(CircleShape)
                                    .background(
                                        if (selected) MaterialTheme.colorScheme.primaryContainer
                                        else Color.Transparent
                                    )
                                    .clickable(enabled = state.connected) {
                                        haptic(Qt43Haptic.TICK)
                                        onSetAutoPowerOff(mins)
                                    }
                                    .padding(vertical = 10.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = label,
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.SemiBold,
                                    color = if (selected) MaterialTheme.colorScheme.onPrimaryContainer
                                    else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
        }

        // Firmware & Power Off
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(28.dp),
                color = MaterialTheme.colorScheme.surfaceContainerLow
            ) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(Icons.Rounded.Info, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text("Firmware", style = MaterialTheme.typography.titleSmall)
                        }
                        Text(
                            text = "v${state.firmware}",
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }

                    Button(
                        onClick = {
                            haptic(Qt43Haptic.WARNING)
                            confirmPowerOff = true
                        },
                        enabled = state.connected,
                        shape = CircleShape,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = MaterialTheme.colorScheme.errorContainer,
                            contentColor = MaterialTheme.colorScheme.onErrorContainer
                        ),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(Icons.Rounded.PowerSettingsNew, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Power off earbuds")
                    }
                }
            }
        }
    }

    if (confirmPowerOff) {
        AlertDialog(
            onDismissRequest = { confirmPowerOff = false },
            title = { Text("Power off earbuds?") },
            text = { Text("Your QCY QT43 earbuds will disconnect and turn off until you open the charging case.") },
            confirmButton = {
                TextButton(onClick = {
                    confirmPowerOff = false
                    haptic(Qt43Haptic.CONFIRM)
                    onPowerOff()
                }) {
                    Text("Power off", color = MaterialTheme.colorScheme.error)
                }
            },
            dismissButton = {
                TextButton(onClick = { confirmPowerOff = false }) {
                    Text("Cancel")
                }
            }
        )
    }
}
