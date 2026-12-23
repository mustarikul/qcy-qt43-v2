package com.mustarikul.qcyqt43

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Bluetooth
import androidx.compose.material.icons.rounded.BluetoothDisabled
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.Headphones
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.NightsStay
import androidx.compose.material.icons.rounded.PowerSettingsNew
import androidx.compose.material.icons.rounded.SportsEsports
import androidx.compose.material.icons.rounded.TouchApp
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import com.mustarikul.qcyqt43.ble.Qt43BleClient
import com.mustarikul.qcyqt43.protocol.EqPreset
import com.mustarikul.qcyqt43.protocol.GestureAction
import com.mustarikul.qcyqt43.protocol.GestureType
import com.mustarikul.qcyqt43.protocol.Qt43Protocol
import com.mustarikul.qcyqt43.protocol.Qt43State
import com.mustarikul.qcyqt43.ui.ExpressiveEqCurve
import com.mustarikul.qcyqt43.ui.ExpressiveModeTile
import com.mustarikul.qcyqt43.ui.Qt43Haptic
import com.mustarikul.qcyqt43.ui.ScallopedBackdrop
import com.mustarikul.qcyqt43.ui.WavyBatteryIndicator
import com.mustarikul.qcyqt43.ui.rememberQt43Haptics
import kotlin.math.roundToInt

class MainActivity : ComponentActivity() {
    private lateinit var bleClient: Qt43BleClient

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        bleClient = Qt43BleClient(applicationContext)
        setContent {
            val dark = isSystemInDarkTheme()
            val ctx = LocalContext.current
            val colors = if (dark) dynamicDarkColorScheme(ctx) else dynamicLightColorScheme(ctx)
            MaterialTheme(colorScheme = colors) {
                Qt43App(bleClient)
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        bleClient.disconnect()
    }
}

@Composable
fun Qt43App(ble: Qt43BleClient) {
    val state by ble.state.collectAsState()
    val ctx = LocalContext.current
    val haptic = rememberQt43Haptics()
    var tab by remember { mutableIntStateOf(0) }

    val permLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { grants ->
        if (grants.values.all { it }) ble.startScanAndConnect()
    }

    fun connectWithPerms() {
        haptic(Qt43Haptic.PRESS)
        val perms = arrayOf(Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT)
        val missing = perms.filter { ContextCompat.checkSelfPermission(ctx, it) != PackageManager.PERMISSION_GRANTED }
        if (missing.isEmpty()) ble.startScanAndConnect() else permLauncher.launch(missing.toTypedArray())
    }

    LaunchedEffect(Unit) {
        connectWithPerms()
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.surface,
        bottomBar = {
            NavigationBar(
                containerColor = MaterialTheme.colorScheme.surfaceContainer,
                tonalElevation = 0.dp
            ) {
                val items = listOf(
                    Triple(0, "Home", Icons.Rounded.Home),
                    Triple(1, "Sound", Icons.Rounded.GraphicEq),
                    Triple(2, "Controls", Icons.Rounded.TouchApp),
                    Triple(3, "Device", Icons.Rounded.Headphones)
                )
                items.forEach { (idx, label, icon) ->
                    NavigationBarItem(
                        selected = tab == idx,
                        onClick = {
                            if (tab != idx) {
                                haptic(Qt43Haptic.TICK)
                                tab = idx
                            }
                        },
                        icon = { Icon(icon, contentDescription = label) },
                        label = {
                            Text(
                                text = label,
                                fontWeight = if (tab == idx) FontWeight.SemiBold else FontWeight.Medium
                            )
                        }
                    )
                }
            }
        }
    ) { padding ->
        AnimatedContent(
            targetState = tab,
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
            transitionSpec = {
                (fadeIn(tween(200)) + slideInVertically(
                    animationSpec = spring(dampingRatio = 0.78f, stiffness = Spring.StiffnessMediumLow),
                    initialOffsetY = { it / 18 }
                )) togetherWith (fadeOut(tween(130)) + slideOutVertically(
                    animationSpec = tween(130),
                    targetOffsetY = { -it / 32 }
                ))
            },
            label = "tab_content"
        ) { currentTab ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                when (currentTab) {
                    0 -> HomeTab(
                        state = state,
                        onConnect = ::connectWithPerms,
                        onDisconnect = {
                            haptic(Qt43Haptic.PRESS)
                            ble.disconnect()
                        },
                        onGameMode = { enabled ->
                            haptic(Qt43Haptic.TOGGLE)
                            ble.setGameMode(enabled)
                        },
                        onOpenSound = {
                            haptic(Qt43Haptic.TICK)
                            tab = 1
                        }
                    )
                    1 -> SoundTab(
                        state = state,
                        onSelectPreset = { preset ->
                            haptic(Qt43Haptic.CONFIRM)
                            ble.selectPreset(preset)
                        },
                        onCustomEq = { gains ->
                            haptic(Qt43Haptic.TICK)
                            ble.setCustomEq(gains)
                        },
                        onBalance = { value ->
                            ble.setBalance(value)
                        }
                    )
                    2 -> ControlsTab(
                        state = state,
                        onSetGesture = { side, g, act ->
                            haptic(Qt43Haptic.CONFIRM)
                            ble.setGesture(side, g, act)
                        },
                        onTapTest = { haptic(Qt43Haptic.PRESS) }
                    )
                    3 -> DeviceTab(
                        state = state,
                        onSleepMode = { enabled ->
                            haptic(Qt43Haptic.TOGGLE)
                            ble.setSleepMode(enabled)
                        },
                        onPromptVol = { vol ->
                            ble.setPromptVolume(vol)
                        },
                        onAutoPowerOff = { mins ->
                            haptic(Qt43Haptic.TICK)
                            ble.setAutoPowerOff(mins)
                        },
                        onPowerOff = {
                            haptic(Qt43Haptic.WARNING)
                            ble.powerOff()
                        }
                    )
                }
                Spacer(Modifier.height(12.dp))
            }
        }
    }
}

@Composable
fun HomeTab(
    state: Qt43State,
    onConnect: () -> Unit,
    onDisconnect: () -> Unit,
    onGameMode: (Boolean) -> Unit,
    onOpenSound: () -> Unit
) {
    var heroView by remember { mutableIntStateOf(0) }
    val heroRes = when (heroView) {
        1 -> R.drawable.qt43_case_closed
        2 -> R.drawable.qt43_bud_left
        else -> R.drawable.qt43_hero_open
    }
    val floatAnim = rememberInfiniteTransition(label = "hero_float")
    val bobY by floatAnim.animateFloat(
        initialValue = 0f,
        targetValue = if (state.connected) -6f else 0f,
        animationSpec = infiniteRepeatable(
            animation = tween(2200),
            repeatMode = RepeatMode.Reverse
        ),
        label = "bob_y"
    )

    // Expressive Hero Showcase Card
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(32.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow
    ) {
        Box(modifier = Modifier.fillMaxWidth()) {
            ScallopedBackdrop(
                color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.55f),
                modifier = Modifier
                    .size(210.dp)
                    .align(Alignment.TopEnd)
                    .offset(x = 46.dp, y = (-42).dp)
            )
            Column(
                modifier = Modifier.padding(22.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.Top
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (state.connected) "Connected · FW ${state.firmware}" else state.statusText,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = state.deviceName,
                            style = MaterialTheme.typography.headlineMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                    FilledTonalButton(
                        onClick = if (state.connected) onDisconnect else onConnect,
                        shape = CircleShape,
                        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp)
                    ) {
                        Icon(
                            imageVector = if (state.connected) Icons.Rounded.Bluetooth else Icons.Rounded.BluetoothDisabled,
                            contentDescription = null,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(Modifier.width(6.dp))
                        Text(if (state.connected) "Disconnect" else "Connect")
                    }
                }

                // Studio Matte Black QCY QT43 Product Showcase
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(190.dp)
                        .graphicsLayer { translationY = bobY },
                    contentAlignment = Alignment.Center
                ) {
                    Surface(
                        modifier = Modifier.size(176.dp),
                        shape = RoundedCornerShape(28.dp),
                        color = Color(0xFFF7F4FB)
                    ) {
                        Image(
                            painter = painterResource(id = heroRes),
                            contentDescription = "QCY Buds QT43 matte black",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                    }
                }

                // Photo view switcher
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(
                        shape = CircleShape,
                        color = MaterialTheme.colorScheme.surfaceContainerHigh
                    ) {
                        Row(
                            modifier = Modifier.padding(4.dp),
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            listOf("In case", "Case", "Earbud").forEachIndexed { idx, label ->
                                val active = heroView == idx
                                Box(
                                    modifier = Modifier
                                        .clip(CircleShape)
                                        .background(
                                            if (active) MaterialTheme.colorScheme.primaryContainer
                                            else Color.Transparent
                                        )
                                        .clickable { heroView = idx }
                                        .padding(horizontal = 14.dp, vertical = 6.dp)
                                ) {
                                    Text(
                                        text = label,
                                        style = MaterialTheme.typography.labelMedium,
                                        fontWeight = FontWeight.SemiBold,
                                        color = if (active) MaterialTheme.colorScheme.onPrimaryContainer
                                        else MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // Individual Wavy Battery Cards
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(
            text = "Battery",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.SemiBold,
            modifier = Modifier.padding(horizontal = 4.dp)
        )
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            BatteryTile(
                label = "Left",
                level = state.batteryLeft,
                imageRes = R.drawable.qt43_bud_left,
                modifier = Modifier.weight(1f)
            )
            BatteryTile(
                label = "Case",
                level = state.batteryCase,
                imageRes = R.drawable.qt43_case_closed,
                modifier = Modifier.weight(1f)
            )
            BatteryTile(
                label = "Right",
                level = state.batteryRight,
                imageRes = R.drawable.qt43_bud_right,
                mirror = true,
                modifier = Modifier.weight(1f)
            )
        }
    }

    // Active EQ shortcut card
    val eqLabel = EqPreset.fromId(state.eqPresetId)?.label ?: "Custom"
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(24.dp))
            .clickable { onOpenSound() },
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 18.dp, vertical = 16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .background(MaterialTheme.colorScheme.secondaryContainer),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Rounded.GraphicEq,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.onSecondaryContainer
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "Active EQ preset",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Text(
                    text = eqLabel,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface
                )
            }
            Icon(
                imageVector = Icons.Rounded.ChevronRight,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }

    // Game Mode Expressive Morphing Tile
    ExpressiveModeTile(
        title = "Game mode",
        subtitle = if (state.gameMode) "Low latency link active" else "Standard audio buffering",
        active = state.gameMode,
        enabled = state.connected,
        icon = Icons.Rounded.SportsEsports,
        onClick = { onGameMode(!state.gameMode) }
    )
}

@Composable
private fun BatteryTile(
    label: String,
    level: Int?,
    imageRes: Int,
    mirror: Boolean = false,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Surface(
                modifier = Modifier.size(44.dp),
                shape = RoundedCornerShape(14.dp),
                color = Color(0xFFF7F4FB)
            ) {
                Image(
                    painter = painterResource(id = imageRes),
                    contentDescription = label,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxSize()
                        .graphicsLayer { scaleX = if (mirror) -1f else 1f }
                )
            }
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = if (level != null) "$level%" else "—",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    color = if (level != null && level <= 20) MaterialTheme.colorScheme.error
                    else MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = label,
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            WavyBatteryIndicator(percent = level)
        }
    }
}

@Composable
fun SoundTab(
    state: Qt43State,
    onSelectPreset: (EqPreset) -> Unit,
    onCustomEq: (List<Int>) -> Unit,
    onBalance: (Int) -> Unit
) {
    Column {
        Text(
            text = "Sound studio",
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Hardware DSP presets and 10-band custom curve",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }

    // Hardware EQ Presets grid
    val presets = EqPreset.entries
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        for (rowIdx in presets.indices step 3) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                for (colIdx in 0 until 3) {
                    val preset = presets.getOrNull(rowIdx + colIdx)
                    if (preset != null) {
                        val selected = state.eqPresetId == preset.id
                        val shapeCorner by animateDpAsState(
                            targetValue = if (selected) 26.dp else 18.dp,
                            animationSpec = spring(dampingRatio = 0.68f, stiffness = 460f),
                            label = "preset_corner"
                        )
                        Surface(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(shapeCorner))
                                .clickable(enabled = state.connected) { onSelectPreset(preset) },
                            shape = RoundedCornerShape(shapeCorner),
                            color = if (selected) MaterialTheme.colorScheme.primaryContainer
                            else MaterialTheme.colorScheme.surfaceContainerLow
                        ) {
                            Column(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 14.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(
                                    text = preset.label,
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.SemiBold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    color = if (selected) MaterialTheme.colorScheme.onPrimaryContainer
                                    else MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = "DSP 0x0${preset.id}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = if (selected) MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.72f)
                                    else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    // Live Curve + 10-band Custom EQ (±6 dB)
    var selectedBand by remember { mutableIntStateOf(0) }
    var draftGains by remember(state.eqGains) { mutableStateOf(state.eqGains.map { it.coerceIn(-6, 6) }) }

    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(28.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow
    ) {
        Column(
            modifier = Modifier.padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            val activeName = EqPreset.fromId(state.eqPresetId)?.label ?: "Custom"
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Curve preview",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = activeName,
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary
                )
            }

            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surfaceContainer
            ) {
                ExpressiveEqCurve(
                    gains = state.eqGains,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(140.dp)
                )
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Qt43Protocol.EQ_FREQS.forEachIndexed { idx, freq ->
                    val selected = selectedBand == idx
                    Surface(
                        modifier = Modifier
                            .clip(CircleShape)
                            .clickable { selectedBand = idx },
                        shape = CircleShape,
                        color = if (selected) MaterialTheme.colorScheme.primaryContainer
                        else MaterialTheme.colorScheme.surfaceContainerHigh
                    ) {
                        Text(
                            text = "$freq · ${if (draftGains[idx] > 0) "+${draftGains[idx]}" else "${draftGains[idx]}"}",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = if (selected) MaterialTheme.colorScheme.onPrimaryContainer
                            else MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                        )
                    }
                }
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(
                    text = "${Qt43Protocol.EQ_FREQS[selectedBand]} Hz",
                    style = MaterialTheme.typography.labelLarge,
                    modifier = Modifier.width(52.dp)
                )
                Slider(
                    value = draftGains[selectedBand].toFloat(),
                    onValueChange = { v ->
                        val next = draftGains.toMutableList()
                        next[selectedBand] = v.roundToInt().coerceIn(-6, 6)
                        draftGains = next
                    },
                    onValueChangeFinished = { onCustomEq(draftGains) },
                    valueRange = -6f..6f,
                    steps = 11,
                    enabled = state.connected,
                    modifier = Modifier.weight(1f)
                )
                Text(
                    text = "${if (draftGains[selectedBand] > 0) "+" else ""}${draftGains[selectedBand]} dB",
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.width(48.dp)
                )
            }
        }
    }

    // Left-Right Balance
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
                    text = "Left-right balance",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = when {
                        state.balance < 50 -> "L ${50 - state.balance}"
                        state.balance > 50 -> "R ${state.balance - 50}"
                        else -> "Centre"
                    },
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier
                        .clip(CircleShape)
                        .clickable(enabled = state.connected) { onBalance(50) }
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                )
            }
            Slider(
                value = state.balance.toFloat(),
                onValueChange = { onBalance(it.roundToInt()) },
                valueRange = 0f..100f,
                enabled = state.connected
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text("L", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("0", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("R", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ControlsTab(
    state: Qt43State,
    onSetGesture: (Int, Int, Int) -> Unit,
    onTapTest: () -> Unit
) {
    var selectedSide by remember { mutableIntStateOf(1) } // 1 = Left, 2 = Right
    var editing by remember { mutableStateOf<GestureType?>(null) }

    Column {
        Text(
            text = "Touch controls",
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Customize capacitive stem gestures per earbud",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }

    // Side switcher + studio earbud visual
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(28.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow
    ) {
        Column(
            modifier = Modifier.padding(18.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Surface(
                shape = CircleShape,
                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    listOf(1 to "Left bud", 2 to "Right bud").forEach { (sideId, label) ->
                        val active = selectedSide == sideId
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(CircleShape)
                                .background(
                                    if (active) MaterialTheme.colorScheme.primaryContainer
                                    else Color.Transparent
                                )
                                .clickable { selectedSide = sideId }
                                .padding(vertical = 10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = label,
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.SemiBold,
                                color = if (active) MaterialTheme.colorScheme.onPrimaryContainer
                                else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }

            Box(
                modifier = Modifier
                    .size(164.dp)
                    .clickable { onTapTest() },
                contentAlignment = Alignment.Center
            ) {
                ScallopedBackdrop(
                    color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.55f),
                    modifier = Modifier.fillMaxSize()
                )
                Surface(
                    modifier = Modifier.size(124.dp),
                    shape = RoundedCornerShape(24.dp),
                    color = Color(0xFFF7F4FB)
                ) {
                    Image(
                        painter = painterResource(
                            id = if (selectedSide == 1) R.drawable.qt43_bud_left else R.drawable.qt43_bud_right
                        ),
                        contentDescription = if (selectedSide == 1) "Left earbud" else "Right earbud",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxSize()
                            .graphicsLayer { scaleX = if (selectedSide == 2) -1f else 1f }
                    )
                }
            }
        }
    }

    // Gesture mapping list
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(28.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow
    ) {
        Column(modifier = Modifier.padding(8.dp)) {
            GestureType.entries.forEachIndexed { idx, g ->
                val actionId = state.gestures[selectedSide to g.id] ?: 0
                val actionLabel = GestureAction.fromId(actionId).label
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(20.dp))
                        .clickable(enabled = state.connected) { editing = g }
                        .padding(horizontal = 16.dp, vertical = 16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = g.label,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Medium,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(
                            text = actionLabel,
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Icon(
                            imageVector = Icons.Rounded.ChevronRight,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
                if (idx < GestureType.entries.lastIndex) {
                    HorizontalDivider(
                        modifier = Modifier.padding(horizontal = 16.dp),
                        color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.4f)
                    )
                }
            }
        }
    }

    editing?.let { g ->
        val current = state.gestures[selectedSide to g.id] ?: 0
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { editing = null },
            sheetState = sheetState,
            shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 28.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text(
                    text = "${if (selectedSide == 1) "Left" else "Right"} · ${g.label}",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(bottom = 8.dp)
                )
                GestureAction.entries.forEach { act ->
                    val chosen = current == act.id
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(18.dp))
                            .clickable {
                                onSetGesture(selectedSide, g.id, act.id)
                                editing = null
                            },
                        shape = RoundedCornerShape(18.dp),
                        color = if (chosen) MaterialTheme.colorScheme.primaryContainer
                        else Color.Transparent
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = act.label,
                                style = MaterialTheme.typography.bodyLarge,
                                fontWeight = if (chosen) FontWeight.SemiBold else FontWeight.Normal,
                                color = if (chosen) MaterialTheme.colorScheme.onPrimaryContainer
                                else MaterialTheme.colorScheme.onSurface
                            )
                            if (chosen) {
                                Icon(
                                    imageVector = Icons.Rounded.Check,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.onPrimaryContainer
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun DeviceTab(
    state: Qt43State,
    onSleepMode: (Boolean) -> Unit,
    onPromptVol: (Int) -> Unit,
    onAutoPowerOff: (Int) -> Unit,
    onPowerOff: () -> Unit
) {
    var confirmPowerOff by remember { mutableStateOf(false) }

    Column {
        Text(
            text = "Device",
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Hardware behavior, prompts, and power management",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }

    ExpressiveModeTile(
        title = "Sleep mode",
        subtitle = if (state.sleepMode) "Touch sensors locked" else "Disable touch controls while resting",
        active = state.sleepMode,
        enabled = state.connected,
        icon = Icons.Rounded.NightsStay,
        onClick = { onSleepMode(!state.sleepMode) }
    )

    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(28.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow
    ) {
        Column(
            modifier = Modifier.padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.VolumeUp,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Text(
                            text = "Voice prompt volume",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                    Text(
                        text = "${state.promptVolume}",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
                Slider(
                    value = state.promptVolume.toFloat(),
                    onValueChange = { onPromptVol(it.roundToInt()) },
                    valueRange = 0f..16f,
                    steps = 15,
                    enabled = state.connected
                )
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.45f))

            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = "Timed power off",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
                Surface(
                    shape = CircleShape,
                    color = MaterialTheme.colorScheme.surfaceContainerHigh,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(4.dp),
                        horizontalArrangement = Arrangement.spacedBy(2.dp)
                    ) {
                        listOf(0 to "Off", 15 to "15m", 30 to "30m", 60 to "60m", 90 to "90m").forEach { (mins, label) ->
                            val selected = state.autoPowerOffMinutes == mins
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(CircleShape)
                                    .background(
                                        if (selected) MaterialTheme.colorScheme.primaryContainer
                                        else Color.Transparent
                                    )
                                    .clickable(enabled = state.connected) { onAutoPowerOff(mins) }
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
    }

    // Firmware & Power Off card
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(28.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(18.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(
                    text = "Firmware version",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = "Installed v${state.firmware}",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Button(
                onClick = { confirmPowerOff = true },
                enabled = state.connected,
                shape = CircleShape,
                colors = ButtonDefaults.buttonColors(
                    containerColor = MaterialTheme.colorScheme.errorContainer,
                    contentColor = MaterialTheme.colorScheme.onErrorContainer
                )
            ) {
                Icon(
                    imageVector = Icons.Rounded.PowerSettingsNew,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp)
                )
                Spacer(Modifier.width(6.dp))
                Text("Power off")
            }
        }
    }

    if (confirmPowerOff) {
        AlertDialog(
            onDismissRequest = { confirmPowerOff = false },
            title = { Text("Power off earbuds?") },
            text = { Text("Both QCY Buds QT43 earbuds will disconnect and turn off.") },
            confirmButton = {
                TextButton(
                    onClick = {
                        confirmPowerOff = false
                        onPowerOff()
                    }
                ) {
                    Text("Power off", color = MaterialTheme.colorScheme.error)
                }
            },
            dismissButton = {
                TextButton(onClick = { confirmPowerOff = false }) { Text("Cancel") }
            }
        )
    }
}
