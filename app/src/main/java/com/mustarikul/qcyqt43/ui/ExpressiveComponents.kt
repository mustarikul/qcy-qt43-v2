package com.mustarikul.qcyqt43.ui

import android.content.Context
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.annotation.DrawableRes
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.sin

/**
 * Material 3 Expressive spring physics presets.
 */
object ExpressiveMotion {
    val SpatialFast = spring<Float>(dampingRatio = 0.62f, stiffness = 700f)
    val SpatialDefault = spring<Float>(dampingRatio = 0.68f, stiffness = 420f)
    val SpatialSlow = spring<Float>(dampingRatio = 0.72f, stiffness = 260f)
}

/**
 * Lightweight Android haptic pulse helper tuned for M3 Expressive interactions.
 */
enum class Qt43Haptic { TICK, PRESS, TOGGLE, CONFIRM, WARNING }

@Composable
fun rememberQt43Haptics(): (Qt43Haptic) -> Unit {
    val context = LocalContext.current
    return remember(context) {
        val vibrator: Vibrator? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            (context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)?.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        }
        { kind: Qt43Haptic ->
            runCatching {
                if (vibrator?.hasVibrator() == true) {
                    val effect = when (kind) {
                        Qt43Haptic.TICK -> VibrationEffect.createPredefined(VibrationEffect.EFFECT_TICK)
                        Qt43Haptic.PRESS -> VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK)
                        Qt43Haptic.TOGGLE -> VibrationEffect.createOneShot(18L, 160)
                        Qt43Haptic.CONFIRM -> VibrationEffect.createWaveform(longArrayOf(0, 12, 32, 20), intArrayOf(0, 130, 0, 210), -1)
                        Qt43Haptic.WARNING -> VibrationEffect.createPredefined(VibrationEffect.EFFECT_DOUBLE_CLICK)
                    }
                    vibrator.vibrate(effect)
                }
            }
        }
    }
}

/**
 * Material 3 Expressive scalloped organic polygon shape for hero backdrops.
 */
@Composable
fun ScallopedBackdrop(
    color: Color,
    modifier: Modifier = Modifier,
    lobes: Int = 12,
    depth: Float = 0.09f
) {
    Canvas(modifier = modifier) {
        val cx = size.width / 2f
        val cy = size.height / 2f
        val baseRadius = size.minDimension * 0.44f
        val path = Path()
        val steps = 120
        for (i in 0..steps) {
            val angle = (i.toFloat() / steps) * (2f * PI.toFloat())
            val r = baseRadius * (1f + depth * sin(angle * lobes))
            val x = cx + r * cos(angle)
            val y = cy + r * sin(angle)
            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        path.close()
        drawPath(path = path, color = color)
    }
}

/**
 * Material 3 Expressive wavy progress indicator for battery levels.
 */
@Composable
fun WavyBatteryIndicator(
    percent: Int?,
    modifier: Modifier = Modifier,
    activeColor: Color = MaterialTheme.colorScheme.primary,
    trackColor: Color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.55f),
    lowColor: Color = MaterialTheme.colorScheme.error,
    animateWave: Boolean = false
) {
    val clamped = ((percent ?: 0).coerceIn(0, 100)) / 100f
    val animatedFraction by animateFloatAsState(
        targetValue = clamped,
        animationSpec = ExpressiveMotion.SpatialDefault,
        label = "battery_fraction"
    )
    val isLow = percent != null && percent <= 20
    val strokeColor = if (isLow) lowColor else activeColor

    val infiniteTransition = rememberInfiniteTransition(label = "wave_shift")
    val phase by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = (2f * PI).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1600, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "wave_phase"
    )
    val effectivePhase = if (animateWave && clamped > 0f) phase else 0f

    Canvas(modifier = modifier.fillMaxWidth().height(16.dp)) {
        val midY = size.height / 2f
        val strokePx = 4.dp.toPx()
        val endX = size.width * animatedFraction
        val waveLength = 26.dp.toPx()
        val amplitude = 3.2.dp.toPx()

        if (animatedFraction < 0.99f) {
            val startTrackX = if (endX > 0f) (endX + 6.dp.toPx()).coerceAtMost(size.width) else 0f
            drawLine(
                color = trackColor,
                start = Offset(startTrackX, midY),
                end = Offset(size.width, midY),
                strokeWidth = strokePx,
                cap = StrokeCap.Round
            )
            // M3 Expressive end stop dot
            drawCircle(
                color = strokeColor,
                radius = 2.6.dp.toPx(),
                center = Offset(size.width - 2.6.dp.toPx(), midY)
            )
        }

        if (endX > 4f) {
            val path = Path()
            val step = 3f
            var x = 0f
            var first = true
            while (x <= endX) {
                val y = midY + sin((x / waveLength) * 2f * PI.toFloat() + effectivePhase) * amplitude
                if (first) {
                    path.moveTo(x, y)
                    first = false
                } else {
                    path.lineTo(x, y)
                }
                x += step
            }
            drawPath(
                path = path,
                color = strokeColor,
                style = Stroke(width = strokePx, cap = StrokeCap.Round, join = StrokeJoin.Round)
            )
        }
    }
}

/**
 * Interactive shape-morphing M3 Expressive toggle tile.
 */
@Composable
fun ExpressiveModeTile(
    title: String,
    subtitle: String,
    active: Boolean,
    enabled: Boolean,
    icon: ImageVector,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val corner by animateDpAsState(
        targetValue = if (active) 28.dp else 20.dp,
        animationSpec = spring(dampingRatio = 0.65f, stiffness = 450f),
        label = "tile_corner"
    )
    val iconCorner by animateDpAsState(
        targetValue = if (active) 24.dp else 14.dp,
        animationSpec = spring(dampingRatio = 0.62f, stiffness = 480f),
        label = "icon_corner"
    )
    val scale by animateFloatAsState(
        targetValue = if (pressed && enabled) 0.96f else 1f,
        animationSpec = ExpressiveMotion.SpatialFast,
        label = "tile_scale"
    )
    val bg = when {
        active -> MaterialTheme.colorScheme.primaryContainer
        else -> MaterialTheme.colorScheme.surfaceContainerLow
    }
    val fg = when {
        active -> MaterialTheme.colorScheme.onPrimaryContainer
        else -> MaterialTheme.colorScheme.onSurface
    }

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .scale(scale)
            .clip(RoundedCornerShape(corner))
            .clickable(
                enabled = enabled,
                interactionSource = interaction,
                indication = null,
                onClick = onClick
            ),
        shape = RoundedCornerShape(corner),
        color = bg,
        tonalElevation = 0.dp
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 18.dp, vertical = 16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(iconCorner))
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
                    modifier = Modifier.size(22.dp)
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = fg.copy(alpha = if (enabled) 1f else 0.5f)
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = fg.copy(alpha = if (enabled) 0.78f else 0.4f)
                )
            }
            Box(
                modifier = Modifier
                    .clip(CircleShape)
                    .background(
                        if (active) MaterialTheme.colorScheme.primary.copy(alpha = 0.14f)
                        else MaterialTheme.colorScheme.surfaceContainerHigh
                    )
                    .padding(horizontal = 12.dp, vertical = 6.dp)
            ) {
                Text(
                    text = if (active) "On" else "Off",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = if (active) MaterialTheme.colorScheme.primary
                    else MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}

/**
 * Dynamic-scale Bezier EQ curve preview handling both ±6 dB custom curves
 * and true ±11 dB hardware DSP curves (e.g., Heavy Bass).
 */
@Composable
fun ExpressiveEqCurve(
    gains: List<Int>,
    modifier: Modifier = Modifier
) {
    val lineColor = MaterialTheme.colorScheme.primary
    val fillTop = MaterialTheme.colorScheme.primary.copy(alpha = 0.24f)
    val zeroColor = MaterialTheme.colorScheme.outlineVariant
    val dotBg = MaterialTheme.colorScheme.surfaceContainerLowest

    Canvas(modifier = modifier) {
        val padX = 16.dp.toPx()
        val padY = 16.dp.toPx()
        val usableW = size.width - padX * 2f
        val usableH = size.height - padY * 2f
        val midY = padY + usableH / 2f

        drawLine(zeroColor.copy(alpha = 0.4f), Offset(padX, padY + usableH * 0.25f), Offset(size.width - padX, padY + usableH * 0.25f), strokeWidth = 1.5f)
        drawLine(zeroColor, Offset(padX, midY), Offset(size.width - padX, midY), strokeWidth = 2f)
        drawLine(zeroColor.copy(alpha = 0.4f), Offset(padX, padY + usableH * 0.75f), Offset(size.width - padX, padY + usableH * 0.75f), strokeWidth = 1.5f)

        if (gains.size < 2) return@Canvas
        val maxAbs = max(6, gains.maxOf { kotlin.math.abs(it) }).toFloat()
        val stepX = usableW / (gains.size - 1)

        val pts = gains.mapIndexed { i, g ->
            Offset(padX + i * stepX, midY - (g / maxAbs) * (usableH * 0.46f))
        }

        val linePath = Path().apply {
            moveTo(pts.first().x, pts.first().y)
            for (i in 0 until pts.size - 1) {
                val p0 = pts[if (i == 0) i else i - 1]
                val p1 = pts[i]
                val p2 = pts[i + 1]
                val p3 = pts[if (i + 2 < pts.size) i + 2 else i + 1]
                cubicTo(
                    p1.x + (p2.x - p0.x) / 6f,
                    p1.y + (p2.y - p0.y) / 6f,
                    p2.x - (p3.x - p1.x) / 6f,
                    p2.y - (p3.y - p1.y) / 6f,
                    p2.x,
                    p2.y
                )
            }
        }

        val fillPath = Path().apply {
            addPath(linePath)
            lineTo(pts.last().x, size.height - 4.dp.toPx())
            lineTo(pts.first().x, size.height - 4.dp.toPx())
            close()
        }

        drawPath(fillPath, fillTop)
        drawPath(linePath, lineColor, style = Stroke(width = 3.5.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
        pts.forEach { p ->
            drawCircle(dotBg, radius = 5.dp.toPx(), center = p)
            drawCircle(lineColor, radius = 5.dp.toPx(), center = p, style = Stroke(width = 2.5.dp.toPx()))
        }
    }
}

/**
 * Renders a transparent hardware cutout PNG layered over a pre-dilated silhouette mask
 * tinted dynamically with Material color (no white box background).
 */
@Composable
fun CutoutSticker(
    @DrawableRes imageRes: Int,
    @DrawableRes outlineRes: Int,
    outlineColor: Color,
    contentDescription: String?,
    modifier: Modifier = Modifier,
    contentScale: ContentScale = ContentScale.Fit,
    alpha: Float = 1f
) {
    Box(modifier = modifier.alpha(alpha), contentAlignment = Alignment.Center) {
        Image(
            painter = painterResource(id = outlineRes),
            contentDescription = null,
            contentScale = contentScale,
            colorFilter = ColorFilter.tint(outlineColor),
            modifier = Modifier.fillMaxSize()
        )
        Image(
            painter = painterResource(id = imageRes),
            contentDescription = contentDescription,
            contentScale = contentScale,
            modifier = Modifier.fillMaxSize()
        )
    }
}

/**
 * Material 3 Expressive animated wavy progress bar with interactive tap & drag seeking.
 */
@Composable
fun WavyMediaProgressBar(
    progress: Float,
    isPlaying: Boolean,
    activeColor: Color,
    trackColor: Color,
    modifier: Modifier = Modifier,
    seekEnabled: Boolean = false,
    onScrubFraction: ((Float?) -> Unit)? = null,
    onSeekCommit: ((Float) -> Unit)? = null
) {
    val clamped = progress.coerceIn(0f, 1f)
    var isDragging by remember { mutableStateOf(false) }
    var dragFraction by remember { mutableFloatStateOf(clamped) }
    var trackWidthPx by remember { mutableFloatStateOf(1f) }

    val displayTarget = if (isDragging) dragFraction else clamped
    val animatedProgress by animateFloatAsState(
        targetValue = displayTarget,
        animationSpec = if (isDragging) tween(durationMillis = 0) else tween(durationMillis = 280),
        label = "media_progress"
    )
    val infiniteTransition = rememberInfiniteTransition(label = "media_wave")
    val phase by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = (2f * PI).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1500, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "media_wave_phase"
    )
    val ampFactor by animateFloatAsState(
        targetValue = if (isPlaying && !isDragging) 1f else 0f,
        animationSpec = tween(durationMillis = 240),
        label = "media_wave_amp"
    )
    val thumbRadiusFactor by animateFloatAsState(
        targetValue = if (isDragging) 1.35f else 1f,
        animationSpec = ExpressiveMotion.SpatialFast,
        label = "media_thumb_scale"
    )

    val gestureModifier = if (seekEnabled && onSeekCommit != null) {
        modifier
            .fillMaxWidth()
            .height(28.dp)
            .onSizeChanged { size ->
                if (size.width > 0) trackWidthPx = size.width.toFloat()
            }
            .pointerInput(onSeekCommit) {
                detectTapGestures { offset ->
                    val frac = (offset.x / trackWidthPx).coerceIn(0f, 1f)
                    onScrubFraction?.invoke(null)
                    onSeekCommit(frac)
                }
            }
            .pointerInput(onSeekCommit) {
                detectHorizontalDragGestures(
                    onDragStart = { offset ->
                        isDragging = true
                        val frac = (offset.x / trackWidthPx).coerceIn(0f, 1f)
                        dragFraction = frac
                        onScrubFraction?.invoke(frac)
                    },
                    onDragEnd = {
                        val finalFrac = dragFraction
                        isDragging = false
                        onScrubFraction?.invoke(null)
                        onSeekCommit(finalFrac)
                    },
                    onDragCancel = {
                        isDragging = false
                        onScrubFraction?.invoke(null)
                    },
                    onHorizontalDrag = { change, _ ->
                        change.consume()
                        val frac = (change.position.x / trackWidthPx).coerceIn(0f, 1f)
                        dragFraction = frac
                        onScrubFraction?.invoke(frac)
                    }
                )
            }
    } else {
        modifier
            .fillMaxWidth()
            .height(20.dp)
    }

    Canvas(modifier = gestureModifier) {
        val midY = size.height / 2f
        val strokePx = 4.dp.toPx()
        val padPx = if (seekEnabled) 8.dp.toPx() else 0f
        val usableW = (size.width - padPx * 2f).coerceAtLeast(1f)
        val endX = padPx + usableW * animatedProgress
        val waveLength = 24.dp.toPx()
        val amplitude = 3.2.dp.toPx() * ampFactor

        if (animatedProgress < 0.99f) {
            val startTrackX = (endX + if (seekEnabled) 8.dp.toPx() else 5.dp.toPx()).coerceAtMost(size.width - padPx)
            if (startTrackX < size.width - padPx) {
                drawLine(
                    color = trackColor,
                    start = Offset(startTrackX, midY),
                    end = Offset(size.width - padPx, midY),
                    strokeWidth = strokePx,
                    cap = StrokeCap.Round
                )
            }
            drawCircle(
                color = activeColor,
                radius = 2.4.dp.toPx(),
                center = Offset(size.width - padPx - 1.dp.toPx(), midY)
            )
        }

        if (endX > padPx + 2f) {
            val path = Path()
            val step = 3f
            var x = padPx
            var first = true
            while (x <= endX) {
                val y = midY + sin(((x - padPx) / waveLength) * 2f * PI.toFloat() + phase) * amplitude
                if (first) {
                    path.moveTo(x, y)
                    first = false
                } else {
                    path.lineTo(x, y)
                }
                x += step
            }
            drawPath(
                path = path,
                color = activeColor,
                style = Stroke(width = strokePx, cap = StrokeCap.Round, join = StrokeJoin.Round)
            )
        }

        if (seekEnabled) {
            drawCircle(
                color = activeColor,
                radius = 6.dp.toPx() * thumbRadiusFactor,
                center = Offset(endX, midY)
            )
        }
    }
}
