package com.mustarikul.qcyqt43.ui

import android.content.Context
import android.graphics.Bitmap
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

enum class ThemePreference(val key: String, val label: String) {
    SYSTEM("system", "System"),
    LIGHT("light", "Light"),
    DARK("dark", "Dark");

    companion object {
        fun fromKey(key: String?): ThemePreference =
            entries.firstOrNull { it.key == key } ?: DARK
    }
}

object ThemePreferences {
    private const val PREFS_NAME = "qt43_appearance_prefs"
    private const val KEY_THEME_MODE = "theme_mode"
    private const val KEY_ALBUM_SYNC = "album_theme_sync"

    fun loadThemeMode(context: Context): ThemePreference {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        return ThemePreference.fromKey(prefs.getString(KEY_THEME_MODE, ThemePreference.SYSTEM.key))
    }

    fun saveThemeMode(context: Context, mode: ThemePreference) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_THEME_MODE, mode.key)
            .apply()
    }

    fun loadAlbumSync(context: Context): Boolean {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        return prefs.getBoolean(KEY_ALBUM_SYNC, true)
    }

    fun saveAlbumSync(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(KEY_ALBUM_SYNC, enabled)
            .apply()
    }
}

/**
 * Pure-Kotlin vibrant seed color extractor from album artwork.
 * Samples a downscaled grid, skips near-black/white/gray pixels, and picks the
 * most representative saturated hue bucket without any external dependencies.
 */
fun extractVibrantSeedColor(bitmap: Bitmap): Int? {
    if (bitmap.width <= 0 || bitmap.height <= 0) return null
    val sampleW = min(24, bitmap.width)
    val sampleH = min(24, bitmap.height)
    val scaled = runCatching {
        if (bitmap.width > sampleW || bitmap.height > sampleH) {
            Bitmap.createScaledBitmap(bitmap, sampleW, sampleH, true)
        } else {
            bitmap
        }
    }.getOrNull() ?: return null

    val hsv = FloatArray(3)
    val bucketWeight = FloatArray(12)
    val bucketSumR = FloatArray(12)
    val bucketSumG = FloatArray(12)
    val bucketSumB = FloatArray(12)

    for (y in 0 until scaled.height) {
        for (x in 0 until scaled.width) {
            val px = scaled.getPixel(x, y)
            val a = (px ushr 24) and 0xFF
            if (a < 180) continue
            val r = (px ushr 16) and 0xFF
            val g = (px ushr 8) and 0xFF
            val b = px and 0xFF
            android.graphics.Color.RGBToHSV(r, g, b, hsv)
            val sat = hsv[1]
            val value = hsv[2]
            if (value < 0.14f || value > 0.96f || sat < 0.16f) continue
            val bucket = (((hsv[0] / 30f).toInt()) % 12 + 12) % 12
            val valueBoost = 1f - abs(value - 0.58f)
            val w = (sat * sat) * (0.45f + valueBoost)
            bucketWeight[bucket] += w
            bucketSumR[bucket] += r * w
            bucketSumG[bucket] += g * w
            bucketSumB[bucket] += b * w
        }
    }

    if (scaled !== bitmap) {
        scaled.recycle()
    }

    var bestBucket = -1
    var bestScore = 0f
    for (i in 0 until 12) {
        if (bucketWeight[i] > bestScore) {
            bestScore = bucketWeight[i]
            bestBucket = i
        }
    }

    if (bestBucket < 0 || bestScore <= 0.15f) return null
    val r = (bucketSumR[bestBucket] / bestScore).toInt().coerceIn(0, 255)
    val g = (bucketSumG[bestBucket] / bestScore).toInt().coerceIn(0, 255)
    val b = (bucketSumB[bestBucket] / bestScore).toInt().coerceIn(0, 255)
    return android.graphics.Color.rgb(r, g, b)
}

private fun hslToColor(hue: Float, sat: Float, light: Float): Color {
    val h = ((hue % 360f) + 360f) % 360f
    val s = sat.coerceIn(0f, 1f)
    val l = light.coerceIn(0f, 1f)
    val c = (1f - abs(2f * l - 1f)) * s
    val x = c * (1f - abs((h / 60f) % 2f - 1f))
    val m = l - c / 2f
    val (r1, g1, b1) = when {
        h < 60f -> Triple(c, x, 0f)
        h < 120f -> Triple(x, c, 0f)
        h < 180f -> Triple(0f, c, x)
        h < 240f -> Triple(0f, x, c)
        h < 300f -> Triple(x, 0f, c)
        else -> Triple(c, 0f, x)
    }
    return Color(
        red = (r1 + m).coerceIn(0f, 1f),
        green = (g1 + m).coerceIn(0f, 1f),
        blue = (b1 + m).coerceIn(0f, 1f),
        alpha = 1f
    )
}

private fun rgbToHsl(argb: Int): FloatArray {
    val r = ((argb ushr 16) and 0xFF) / 255f
    val g = ((argb ushr 8) and 0xFF) / 255f
    val b = (argb and 0xFF) / 255f
    val maxC = max(r, max(g, b))
    val minC = min(r, min(g, b))
    val delta = maxC - minC
    val l = (maxC + minC) / 2f
    val s = if (delta == 0f) 0f else delta / (1f - abs(2f * l - 1f))
    val h = when {
        delta == 0f -> 0f
        maxC == r -> 60f * (((g - b) / delta) % 6f)
        maxC == g -> 60f * (((b - r) / delta) + 2f)
        else -> 60f * (((r - g) / delta) + 4f)
    }
    return floatArrayOf((h + 360f) % 360f, s, l)
}

/**
 * Generates an expressive Material 3 tonal ColorScheme derived from a vibrant album art seed.
 */
fun buildExpressiveColorScheme(seedArgb: Int, darkTheme: Boolean): ColorScheme {
    val hsl = rgbToHsl(seedArgb)
    val hue = hsl[0]
    val pSat = hsl[1].coerceIn(0.42f, 0.78f)
    val nSat = (pSat * 0.22f).coerceIn(0.06f, 0.16f)
    val secHue = (hue + 24f) % 360f
    val terHue = (hue + 56f) % 360f

    return if (darkTheme) {
        darkColorScheme(
            primary = hslToColor(hue, (pSat * 0.95f).coerceAtMost(0.82f), 0.76f),
            onPrimary = hslToColor(hue, pSat, 0.16f),
            primaryContainer = hslToColor(hue, (pSat * 0.72f).coerceIn(0.28f, 0.60f), 0.26f),
            onPrimaryContainer = hslToColor(hue, 0.78f, 0.90f),
            secondary = hslToColor(secHue, 0.42f, 0.76f),
            onSecondary = hslToColor(secHue, 0.35f, 0.18f),
            secondaryContainer = hslToColor(secHue, 0.30f, 0.24f),
            onSecondaryContainer = hslToColor(secHue, 0.52f, 0.89f),
            tertiary = hslToColor(terHue, 0.52f, 0.75f),
            onTertiary = hslToColor(terHue, 0.42f, 0.17f),
            tertiaryContainer = hslToColor(terHue, 0.38f, 0.25f),
            onTertiaryContainer = hslToColor(terHue, 0.62f, 0.90f),
            background = hslToColor(hue, nSat, 0.065f),
            onBackground = hslToColor(hue, nSat * 0.8f, 0.91f),
            surface = hslToColor(hue, nSat, 0.065f),
            onSurface = hslToColor(hue, nSat * 0.8f, 0.91f),
            surfaceVariant = hslToColor(hue, nSat * 1.15f, 0.19f),
            onSurfaceVariant = hslToColor(hue, nSat * 0.95f, 0.74f),
            surfaceContainerLowest = hslToColor(hue, nSat, 0.045f),
            surfaceContainerLow = hslToColor(hue, nSat * 1.05f, 0.105f),
            surfaceContainer = hslToColor(hue, nSat * 1.1f, 0.135f),
            surfaceContainerHigh = hslToColor(hue, nSat * 1.15f, 0.17f),
            surfaceContainerHighest = hslToColor(hue, nSat * 1.2f, 0.215f),
            outline = hslToColor(hue, nSat * 0.9f, 0.52f),
            outlineVariant = hslToColor(hue, nSat * 0.9f, 0.27f),
            error = Color(0xFFFFB4AB),
            onError = Color(0xFF690005),
            errorContainer = Color(0xFF93000A),
            onErrorContainer = Color(0xFFFFDAD6)
        )
    } else {
        lightColorScheme(
            primary = hslToColor(hue, (pSat * 0.92f).coerceIn(0.40f, 0.76f), 0.39f),
            onPrimary = Color.White,
            primaryContainer = hslToColor(hue, (pSat * 0.78f).coerceIn(0.32f, 0.72f), 0.88f),
            onPrimaryContainer = hslToColor(hue, pSat, 0.14f),
            secondary = hslToColor(secHue, 0.38f, 0.41f),
            onSecondary = Color.White,
            secondaryContainer = hslToColor(secHue, 0.45f, 0.89f),
            onSecondaryContainer = hslToColor(secHue, 0.42f, 0.16f),
            tertiary = hslToColor(terHue, 0.48f, 0.42f),
            onTertiary = Color.White,
            tertiaryContainer = hslToColor(terHue, 0.52f, 0.88f),
            onTertiaryContainer = hslToColor(terHue, 0.48f, 0.15f),
            background = hslToColor(hue, nSat * 0.75f, 0.965f),
            onBackground = hslToColor(hue, nSat * 1.3f, 0.12f),
            surface = hslToColor(hue, nSat * 0.75f, 0.965f),
            onSurface = hslToColor(hue, nSat * 1.3f, 0.12f),
            surfaceVariant = hslToColor(hue, nSat * 1.1f, 0.90f),
            onSurfaceVariant = hslToColor(hue, nSat * 1.1f, 0.34f),
            surfaceContainerLowest = Color.White,
            surfaceContainerLow = hslToColor(hue, nSat * 0.85f, 0.94f),
            surfaceContainer = hslToColor(hue, nSat * 0.95f, 0.915f),
            surfaceContainerHigh = hslToColor(hue, nSat * 1.05f, 0.885f),
            surfaceContainerHighest = hslToColor(hue, nSat * 1.1f, 0.855f),
            outline = hslToColor(hue, nSat * 0.85f, 0.50f),
            outlineVariant = hslToColor(hue, nSat * 0.85f, 0.80f),
            error = Color(0xFFBA1A1A),
            onError = Color.White,
            errorContainer = Color(0xFFFFDAD6),
            onErrorContainer = Color(0xFF410002)
        )
    }
}

/**
 * Smoothly cross-fades the Material 3 Expressive ColorScheme whenever the user
 * toggles Light/Dark mode or a new album cover changes the extracted seed hue.
 */
@Composable
fun rememberAnimatedColorScheme(target: ColorScheme): ColorScheme {
    val spec = tween<Color>(durationMillis = 520)
    val primary by animateColorAsState(target.primary, spec, label = "c_primary")
    val onPrimary by animateColorAsState(target.onPrimary, spec, label = "c_onPrimary")
    val primaryContainer by animateColorAsState(target.primaryContainer, spec, label = "c_pCont")
    val onPrimaryContainer by animateColorAsState(target.onPrimaryContainer, spec, label = "c_onPCont")
    val secondary by animateColorAsState(target.secondary, spec, label = "c_secondary")
    val onSecondary by animateColorAsState(target.onSecondary, spec, label = "c_onSecondary")
    val secondaryContainer by animateColorAsState(target.secondaryContainer, spec, label = "c_sCont")
    val onSecondaryContainer by animateColorAsState(target.onSecondaryContainer, spec, label = "c_onSCont")
    val tertiary by animateColorAsState(target.tertiary, spec, label = "c_tertiary")
    val tertiaryContainer by animateColorAsState(target.tertiaryContainer, spec, label = "c_tCont")
    val onTertiaryContainer by animateColorAsState(target.onTertiaryContainer, spec, label = "c_onTCont")
    val background by animateColorAsState(target.background, spec, label = "c_bg")
    val onBackground by animateColorAsState(target.onBackground, spec, label = "c_onBg")
    val surface by animateColorAsState(target.surface, spec, label = "c_surf")
    val onSurface by animateColorAsState(target.onSurface, spec, label = "c_onSurf")
    val onSurfaceVariant by animateColorAsState(target.onSurfaceVariant, spec, label = "c_onSurfVar")
    val surfLowest by animateColorAsState(target.surfaceContainerLowest, spec, label = "c_sLowest")
    val surfLow by animateColorAsState(target.surfaceContainerLow, spec, label = "c_sLow")
    val surfMid by animateColorAsState(target.surfaceContainer, spec, label = "c_sMid")
    val surfHigh by animateColorAsState(target.surfaceContainerHigh, spec, label = "c_sHigh")
    val surfHighest by animateColorAsState(target.surfaceContainerHighest, spec, label = "c_sHighest")
    val outline by animateColorAsState(target.outline, spec, label = "c_outline")
    val outlineVariant by animateColorAsState(target.outlineVariant, spec, label = "c_outlineVar")

    return target.copy(
        primary = primary,
        onPrimary = onPrimary,
        primaryContainer = primaryContainer,
        onPrimaryContainer = onPrimaryContainer,
        secondary = secondary,
        onSecondary = onSecondary,
        secondaryContainer = secondaryContainer,
        onSecondaryContainer = onSecondaryContainer,
        tertiary = tertiary,
        tertiaryContainer = tertiaryContainer,
        onTertiaryContainer = onTertiaryContainer,
        background = background,
        onBackground = onBackground,
        surface = surface,
        onSurface = onSurface,
        onSurfaceVariant = onSurfaceVariant,
        surfaceContainerLowest = surfLowest,
        surfaceContainerLow = surfLow,
        surfaceContainer = surfMid,
        surfaceContainerHigh = surfHigh,
        surfaceContainerHighest = surfHighest,
        outline = outline,
        outlineVariant = outlineVariant
    )
}

/** Fallback expressive seed if no artwork is playing and dynamic colors are unavailable. */
val DefaultExpressiveSeedArgb: Int = Color(0xFF6750A4).toArgb()
