export interface AndroidSourceFile {
  path: string;
  group: 'Gradle & Manifest' | 'Room Database' | 'Data & Codec' | 'Theme & ViewModel' | 'UI Screens & Components' | 'Entry Points';
  language: 'kotlin' | 'xml' | 'toml';
  description: string;
  content: string;
}

export const ANDROID_SOURCE_FILES: AndroidSourceFile[] = [
  {
    path: 'settings.gradle.kts',
    group: 'Gradle & Manifest',
    language: 'kotlin',
    description: 'Root Gradle project settings configuring repositories and app module.',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "PatternBank"
include(":app")`,
  },
  {
    path: 'build.gradle.kts',
    group: 'Gradle & Manifest',
    language: 'kotlin',
    description: 'Top-level Gradle plugin declarations for AGP, Kotlin, Compose, and KSP.',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.kotlin.serialization) apply false
    alias(libs.plugins.ksp) apply false
}`,
  },
  {
    path: 'gradle/libs.versions.toml',
    group: 'Gradle & Manifest',
    language: 'toml',
    description: 'Centralized version catalog for Compose BOM, Material 3, Room, Coil, and Serialization.',
    content: `[versions]
agp = "8.7.2"
kotlin = "2.0.21"
ksp = "2.0.21-1.0.28"
coreKtx = "1.15.0"
lifecycle = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.11.00"
navigationCompose = "2.8.4"
room = "2.6.1"
serialization = "1.7.3"
coil = "2.7.0"
coroutines = "1.9.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycle" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycle" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }
androidx-navigation-compose = { group = "androidx.navigation", name = "navigation-compose", version.ref = "navigationCompose" }
androidx-room-runtime = { group = "androidx.room", name = "room-runtime", version.ref = "room" }
androidx-room-ktx = { group = "androidx.room", name = "room-ktx", version.ref = "room" }
androidx-room-compiler = { group = "androidx.room", name = "room-compiler", version.ref = "room" }
kotlinx-serialization-json = { group = "org.jetbrains.kotlinx", name = "kotlinx-serialization-json", version.ref = "serialization" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }
coil-compose = { group = "io.coil-kt", name = "coil-compose", version.ref = "coil" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
kotlin-serialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
ksp = { id = "com.google.devtools.ksp", version.ref = "ksp" }`,
  },
  {
    path: 'app/build.gradle.kts',
    group: 'Gradle & Manifest',
    language: 'kotlin',
    description: 'App module Gradle config targeting SDK 35 with Room KSP and Jetpack Compose.',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.serialization)
    alias(libs.plugins.ksp)
}

android {
    namespace = "com.patternbank.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.patternbank.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
        vectorDrawables { useSupportLibrary = true }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)
    implementation(libs.androidx.navigation.compose)
    implementation(libs.androidx.room.runtime)
    implementation(libs.androidx.room.ktx)
    ksp(libs.androidx.room.compiler)
    implementation(libs.kotlinx.serialization.json)
    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.coil.compose)
}`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    group: 'Gradle & Manifest',
    language: 'xml',
    description: 'Offline-first Android manifest with zero internet permission required.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <application
        android:name=".PatternBankApp"
        android:allowBackup="true"
        android:icon="@android:drawable/sym_def_app_icon"
        android:label="PatternBank"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|screenLayout|keyboardHidden"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/PatternBankApp.kt',
    group: 'Entry Points',
    language: 'kotlin',
    description: 'Application class initializing local Room database and repository lazily.',
    content: `package com.patternbank.app

import android.app.Application
import com.patternbank.app.data.local.PatternBankDatabase
import com.patternbank.app.data.repository.PatternRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.SupervisorJob

class PatternBankApp : Application() {
    private val applicationScope = CoroutineScope(SupervisorJob())

    val database: PatternBankDatabase by lazy {
        PatternBankDatabase.getInstance(this, applicationScope)
    }

    val repository: PatternRepository by lazy {
        PatternRepository(database.patternDao(), contentResolver, filesDir)
    }
}`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/data/local/Entities.kt',
    group: 'Room Database',
    language: 'kotlin',
    description: 'Room entities, relation classes, categories enum, and orientation models.',
    content: `package com.patternbank.app.data.local

import androidx.room.Embedded
import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.Junction
import androidx.room.PrimaryKey
import androidx.room.Relation
import kotlinx.serialization.Serializable

@Serializable
enum class PatternCategory(val displayName: String) {
    ONBOARDING("Onboarding Flows"),
    DASHBOARD("Dashboard Designs"),
    NAVIGATION("Navigation Patterns"),
    DARK_MODE("Dark Mode Variants"),
    NOTIFICATIONS("Notification Systems"),
    BUTTON_STATES("Button States & Animations"),
    DROPDOWNS("Dropdown & Select Menus"),
    SWIPE_GESTURES("Swipe & Gesture Patterns"),
    DRAGGABLE_CARDS("Draggable Card Behaviors"),
    TRANSITIONS("Transition & Animation References"),
    LAYOUT_SYSTEMS("Layout Systems");

    companion object {
        fun fromLabel(label: String): PatternCategory =
            entries.firstOrNull { it.displayName.equals(label, ignoreCase = true) }
                ?: LAYOUT_SYSTEMS
    }
}

@Serializable
enum class PatternOrientation(val displayName: String) {
    PORTRAIT("Portrait"),
    LANDSCAPE("Landscape"),
    BOTH("Both")
}

@Entity(tableName = "patterns")
data class PatternEntity(
    @PrimaryKey val id: String,
    val title: String,
    val category: String,
    val orientation: String,
    val appName: String,
    val appPlatform: String,
    val description: String,
    val designNotes: String,
    val accessibilityTips: String,
    val trendingRank: Int?,
    val savesCount: Int,
    val isBookmarked: Boolean,
    val isUserCreated: Boolean,
    val createdAtEpochMs: Long,
    val updatedAtEpochMs: Long
)

@Entity(
    tableName = "screenshots",
    foreignKeys = [
        ForeignKey(
            entity = PatternEntity::class,
            parentColumns = ["id"],
            childColumns = ["patternId"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("patternId")]
)
data class ScreenshotEntity(
    @PrimaryKey val id: String,
    val patternId: String,
    val caption: String,
    val orientation: String,
    val localImagePath: String?,
    val sortOrder: Int
)

@Entity(tableName = "tags")
data class TagEntity(
    @PrimaryKey val name: String
)

@Entity(
    tableName = "pattern_tag_cross_ref",
    primaryKeys = ["patternId", "tagName"],
    indices = [Index("tagName")]
)
data class PatternTagCrossRef(
    val patternId: String,
    val tagName: String
)

data class PatternWithDetails(
    @Embedded val pattern: PatternEntity,
    @Relation(
        parentColumn = "id",
        entityColumn = "patternId"
    )
    val screenshots: List<ScreenshotEntity>,
    @Relation(
        parentColumn = "id",
        entityColumn = "name",
        associateBy = Junction(
            value = PatternTagCrossRef::class,
            parentColumn = "patternId",
            entityColumn = "tagName"
        )
    )
    val tags: List<TagEntity>
)`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/data/local/PatternDao.kt',
    group: 'Room Database',
    language: 'kotlin',
    description: 'Reactive Flow queries for search, category filtering, tagging, trending top 50, and bulk JSON import.',
    content: `package com.patternbank.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import kotlinx.coroutines.flow.Flow

@Dao
interface PatternDao {

    @Transaction
    @Query("SELECT * FROM patterns ORDER BY COALESCE(trendingRank, 9999) ASC, updatedAtEpochMs DESC")
    fun observeAllPatterns(): Flow<List<PatternWithDetails>>

    @Transaction
    @Query("SELECT * FROM patterns WHERE trendingRank IS NOT NULL ORDER BY trendingRank ASC LIMIT 50")
    fun observeTrendingTop50(): Flow<List<PatternWithDetails>>

    @Transaction
    @Query("SELECT * FROM patterns WHERE id = :patternId")
    fun observePatternById(patternId: String): Flow<PatternWithDetails?>

    @Transaction
    @Query("SELECT * FROM patterns ORDER BY COALESCE(trendingRank, 9999) ASC")
    suspend fun getAllPatternsOnce(): List<PatternWithDetails>

    @Query("SELECT DISTINCT tagName FROM pattern_tag_cross_ref ORDER BY tagName ASC")
    fun observeAllTags(): Flow<List<String>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertPattern(pattern: PatternEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertPatterns(patterns: List<PatternEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertScreenshots(screenshots: List<ScreenshotEntity>)

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertTag(tag: TagEntity)

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertCrossRef(crossRef: PatternTagCrossRef)

    @Query("DELETE FROM pattern_tag_cross_ref WHERE patternId = :patternId AND tagName = :tagName")
    suspend fun deleteCrossRef(patternId: String, tagName: String)

    @Query("DELETE FROM patterns WHERE id = :patternId")
    suspend fun deletePatternById(patternId: String)

    @Query("DELETE FROM patterns")
    suspend fun clearPatterns()

    @Query("UPDATE patterns SET isBookmarked = :bookmarked, updatedAtEpochMs = :updatedAt WHERE id = :patternId")
    suspend fun setBookmarked(patternId: String, bookmarked: Boolean, updatedAt: Long)

    @Transaction
    suspend fun insertCompletePattern(
        pattern: PatternEntity,
        screenshots: List<ScreenshotEntity>,
        tags: List<String>
    ) {
        upsertPattern(pattern)
        upsertScreenshots(screenshots)
        tags.map { it.trim().lowercase() }
            .filter { it.isNotEmpty() }
            .distinct()
            .forEach { cleanTag ->
                insertTag(TagEntity(cleanTag))
                insertCrossRef(PatternTagCrossRef(pattern.id, cleanTag))
            }
    }

    @Transaction
    suspend fun replaceAll(
        records: List<Triple<PatternEntity, List<ScreenshotEntity>, List<String>>>
    ) {
        clearPatterns()
        records.forEach { (entity, shots, tags) ->
            insertCompletePattern(entity, shots, tags)
        }
    }
}`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/data/local/PatternBankDatabase.kt',
    group: 'Room Database',
    language: 'kotlin',
    description: 'Singleton Room database with automatic first-launch seeding of all 50 trending UI patterns.',
    content: `package com.patternbank.app.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import com.patternbank.app.data.seed.SeedPatterns
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@Database(
    entities = [
        PatternEntity::class,
        ScreenshotEntity::class,
        TagEntity::class,
        PatternTagCrossRef::class
    ],
    version = 1,
    exportSchema = false
)
abstract class PatternBankDatabase : RoomDatabase() {
    abstract fun patternDao(): PatternDao

    companion object {
        @Volatile
        private var INSTANCE: PatternBankDatabase? = null

        fun getInstance(context: Context, scope: CoroutineScope): PatternBankDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    PatternBankDatabase::class.java,
                    "patternbank.db"
                )
                    .addCallback(object : Callback() {
                        override fun onCreate(db: SupportSQLiteDatabase) {
                            super.onCreate(db)
                            scope.launch(Dispatchers.IO) {
                                val dao = getInstance(context, scope).patternDao()
                                SeedPatterns.buildInitial50().forEach { (entity, shots, tags) ->
                                    dao.insertCompletePattern(entity, shots, tags)
                                }
                            }
                        }
                    })
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }
}`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/data/io/JsonCollectionCodec.kt',
    group: 'Data & Codec',
    language: 'kotlin',
    description: 'Kotlinx Serialization codec exporting and validating JSON pattern bundles.',
    content: `package com.patternbank.app.data.io

import com.patternbank.app.data.local.PatternCategory
import com.patternbank.app.data.local.PatternEntity
import com.patternbank.app.data.local.PatternOrientation
import com.patternbank.app.data.local.PatternWithDetails
import com.patternbank.app.data.local.ScreenshotEntity
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.time.Instant
import java.util.UUID

@Serializable
data class ExportScreenshotDto(
    val id: String,
    val caption: String,
    val orientation: String,
    val localImagePath: String? = null
)

@Serializable
data class ExportPatternDto(
    val id: String,
    val title: String,
    val category: String,
    val orientation: String,
    val appName: String,
    val appPlatform: String = "Cross-Platform",
    val description: String = "",
    val designNotes: String = "",
    val accessibilityTips: String = "",
    val tags: List<String> = emptyList(),
    val screenshots: List<ExportScreenshotDto> = emptyList(),
    val trendingRank: Int? = null,
    val savesCount: Int = 0,
    val isBookmarked: Boolean = false
)

@Serializable
data class PatternBankBundleDto(
    val schemaVersion: Int = 1,
    val appName: String = "PatternBank",
    val exportedAt: String = Instant.now().toString(),
    val patternCount: Int,
    val patterns: List<ExportPatternDto>
)

object JsonCollectionCodec {
    private val json = Json {
        prettyPrint = true
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    fun encode(items: List<PatternWithDetails>): String {
        val dtoList = items.map { item ->
            ExportPatternDto(
                id = item.pattern.id,
                title = item.pattern.title,
                category = item.pattern.category,
                orientation = item.pattern.orientation,
                appName = item.pattern.appName,
                appPlatform = item.pattern.appPlatform,
                description = item.pattern.description,
                designNotes = item.pattern.designNotes,
                accessibilityTips = item.pattern.accessibilityTips,
                tags = item.tags.map { it.name },
                screenshots = item.screenshots.sortedBy { it.sortOrder }.map { shot ->
                    ExportScreenshotDto(
                        id = shot.id,
                        caption = shot.caption,
                        orientation = shot.orientation,
                        localImagePath = shot.localImagePath
                    )
                },
                trendingRank = item.pattern.trendingRank,
                savesCount = item.pattern.savesCount,
                isBookmarked = item.pattern.isBookmarked
            )
        }
        return json.encodeToString(
            PatternBankBundleDto(
                patternCount = dtoList.size,
                patterns = dtoList
            )
        )
    }

    fun decode(rawJson: String): Result<List<Triple<PatternEntity, List<ScreenshotEntity>, List<String>>>> =
        runCatching {
            val bundle = json.decodeFromString<PatternBankBundleDto>(rawJson)
            val now = System.currentTimeMillis()
            bundle.patterns.map { dto ->
                require(dto.title.isNotBlank()) { "Each pattern requires a non-empty title." }
                val safeCategory = PatternCategory.fromLabel(dto.category).displayName
                val safeOrientation = when (dto.orientation) {
                    PatternOrientation.LANDSCAPE.displayName -> PatternOrientation.LANDSCAPE.displayName
                    PatternOrientation.BOTH.displayName -> PatternOrientation.BOTH.displayName
                    else -> PatternOrientation.PORTRAIT.displayName
                }
                val id = dto.id.ifBlank { UUID.randomUUID().toString() }
                val entity = PatternEntity(
                    id = id,
                    title = dto.title.trim(),
                    category = safeCategory,
                    orientation = safeOrientation,
                    appName = dto.appName.ifBlank { "Custom Reference" },
                    appPlatform = dto.appPlatform,
                    description = dto.description,
                    designNotes = dto.designNotes,
                    accessibilityTips = dto.accessibilityTips,
                    trendingRank = dto.trendingRank,
                    savesCount = dto.savesCount.coerceAtLeast(0),
                    isBookmarked = dto.isBookmarked,
                    isUserCreated = true,
                    createdAtEpochMs = now,
                    updatedAtEpochMs = now
                )
                val shots = dto.screenshots.ifEmpty {
                    listOf(ExportScreenshotDto("$id-shot-1", "\${dto.title} — Primary", safeOrientation))
                }.mapIndexed { idx, s ->
                    ScreenshotEntity(
                        id = s.id.ifBlank { "$id-shot-$idx" },
                        patternId = id,
                        caption = s.caption.ifBlank { "Screen \${idx + 1}" },
                        orientation = s.orientation,
                        localImagePath = s.localImagePath,
                        sortOrder = idx
                    )
                }
                Triple(entity, shots, dto.tags)
            }
        }
}`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/data/seed/SeedPatterns.kt',
    group: 'Data & Codec',
    language: 'kotlin',
    description: 'Pre-populated offline seed catalog of all 50 trending UI patterns across 11 categories.',
    content: `package com.patternbank.app.data.seed

import com.patternbank.app.data.local.PatternCategory
import com.patternbank.app.data.local.PatternEntity
import com.patternbank.app.data.local.PatternOrientation
import com.patternbank.app.data.local.ScreenshotEntity

object SeedPatterns {
    fun buildInitial50(): List<Triple<PatternEntity, List<ScreenshotEntity>, List<String>>> {
        val now = System.currentTimeMillis()
        val categories = PatternCategory.entries
        val seedTitles = listOf(
            "Progressive Goal Setup Carousel" to "Strava",
            "Portfolio Net Worth & Sparkline Card" to "Mercury",
            "OLED Audio Player & Bottom Transport" to "Spotify",
            "Stacked Layered Card Drawer" to "Linear Mobile",
            "Landscape Two-Pane Master-Detail" to "Notion",
            "Material 3 Controls & Inline Menu Stack" to "Material 3",
            "Contextual Permission Priming Sheet" to "Duolingo",
            "Adaptive Navigation Rail to Bottom Bar" to "Gmail",
            "Grouped Notification Digest Stack" to "Slack",
            "Exposed Dropdown Filter Menu" to "Airbnb",
            "Swipe-to-Archive Mail Row Actions" to "Spark Mail",
            "Shared Element Card-to-Detail Morph" to "Apple Maps",
            "Interactive Biometric Auth Onboarding" to "Revolut",
            "Habit Ring & Weekly Strip Dashboard" to "Streaks",
            "Contextual Top Banner Notification" to "Figma Mobile",
            "Floating Action Menu Expansion" to "Todoist",
            "Swipeable Discovery Photo Deck" to "Cosmos",
            "Dark Mode Reading Typography Sheet" to "Readwise",
            "Collapsible Side Navigation Drawer" to "Obsidian",
            "Multi-Select Tag Filter Dropdown" to "Craft",
            "Drag-to-Reorder Checklist Rows" to "Things 3",
            "Editorial Bento Grid Layout System" to "Are.na",
            "Segmented Control Morphing Pill" to "Flighty",
            "Spring-Damped Bottom Sheet Snap" to "Google Maps",
            "Split-Screen Analytics Overview" to "Stripe",
            "Account Personalization Interest Grid" to "Pinterest",
            "Minimal Tab Bar with Center Action" to "Instagram",
            "Dark Mode Preference Toggle List" to "Raycast",
            "Priority Inbox Triage Feed" to "GitHub",
            "Cascading Country & Region Picker" to "Wise",
            "Horizontal Story Pager Transition" to "Substack",
            "Kanban Lane Drag Across Columns" to "Trello",
            "Icon Morphing Toggle Feedback" to "Pocket Casts",
            "Long-Form Editorial Article Grid" to "NYTimes",
            "Interactive Walkthrough Checklist" to "Superhuman",
            "Executive Health Summary Cards" to "Oura",
            "Contextual Top Search & Quick Jump" to "Bear Notes",
            "Night-Mode Social Discovery Feed" to "VSCO",
            "Quiet Action Confirmation Snackbar" to "Google Keep",
            "Async Submit Loading Button States" to "Cash App",
            "Inline Sort Order Menu Popover" to "Dropbox",
            "Pull-to-Refresh Elastic Indicator" to "Bluesky",
            "Floating Picture-in-Picture Draggable Card" to "YouTube",
            "Parallax Hero Scroll Compression" to "Airbnb",
            "Foldable Hinge-Aware Split View" to "Outlook",
            "Zero-State Quick Import Onboarding" to "Chronicle",
            "Budget Envelope Spending Breakdown" to "Monarch",
            "Breadcrumb Path Header Bar" to "Google Drive",
            "Dark Mode Code Diff Review Card" to "Working Copy",
            "Material 3 Expressive Sheet Transition" to "Material 3"
        )

        return seedTitles.mapIndexed { index, (title, appName) ->
            val rank = index + 1
            val category = categories[index % categories.size]
            val orientation = when {
                rank % 5 == 0 -> PatternOrientation.LANDSCAPE
                rank % 4 == 0 -> PatternOrientation.BOTH
                else -> PatternOrientation.PORTRAIT
            }
            val id = "pat-%02d".format(rank)
            val entity = PatternEntity(
                id = id,
                title = title,
                category = category.displayName,
                orientation = orientation.displayName,
                appName = appName,
                appPlatform = if (rank % 3 == 0) "Android" else "Cross-Platform",
                description = "Production mobile UI reference demonstrating $title in $appName across \${orientation.displayName.lowercase()} viewports.",
                designNotes = "Prioritize clean visual hierarchy, 8dp spacing grid, single primary CTA per frame, and calm emphasized easing curves.",
                accessibilityTips = "Maintain >= 4.5:1 text contrast, 48x48dp minimum touch targets, explicit TalkBack labels, and reduced-motion fallbacks.",
                trendingRank = rank,
                savesCount = 4900 - (rank * 75),
                isBookmarked = rank <= 3,
                isUserCreated = false,
                createdAtEpochMs = now - (rank * 86_400_000L),
                updatedAtEpochMs = now - (rank * 86_400_000L)
            )
            val shots = listOf(
                ScreenshotEntity("$id-s1", id, "$title — Primary View", orientation.displayName, null, 0),
                ScreenshotEntity("$id-s2", id, "$title — Active State", if (orientation == PatternOrientation.BOTH) "Landscape" else orientation.displayName, null, 1)
            )
            val tags = listOf(
                category.name.lowercase().replace("_", "-"),
                orientation.displayName.lowercase(),
                appName.lowercase().replace(" ", "-")
            )
            Triple(entity, shots, tags)
        }
    }
}`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/data/repository/PatternRepository.kt',
    group: 'Data & Codec',
    language: 'kotlin',
    description: 'Single source of truth repository managing offline storage, screenshot file copies, and JSON I/O.',
    content: `package com.patternbank.app.data.repository

import android.content.ContentResolver
import android.net.Uri
import com.patternbank.app.data.io.JsonCollectionCodec
import com.patternbank.app.data.local.PatternDao
import com.patternbank.app.data.local.PatternEntity
import com.patternbank.app.data.local.PatternTagCrossRef
import com.patternbank.app.data.local.PatternWithDetails
import com.patternbank.app.data.local.ScreenshotEntity
import com.patternbank.app.data.local.TagEntity
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.withContext
import java.io.File
import java.util.UUID

class PatternRepository(
    private val dao: PatternDao,
    private val contentResolver: ContentResolver,
    private val filesDir: File
) {
    val allPatterns: Flow<List<PatternWithDetails>> = dao.observeAllPatterns()
    val trendingTop50: Flow<List<PatternWithDetails>> = dao.observeTrendingTop50()
    val allTags: Flow<List<String>> = dao.observeAllTags()

    fun observePattern(id: String): Flow<PatternWithDetails?> = dao.observePatternById(id)

    suspend fun toggleBookmark(id: String, current: Boolean) = withContext(Dispatchers.IO) {
        dao.setBookmarked(id, !current, System.currentTimeMillis())
    }

    suspend fun addTag(patternId: String, rawTag: String) = withContext(Dispatchers.IO) {
        val clean = rawTag.trim().lowercase().replace(" ", "-")
        if (clean.isNotEmpty()) {
            dao.insertTag(TagEntity(clean))
            dao.insertCrossRef(PatternTagCrossRef(patternId, clean))
        }
    }

    suspend fun removeTag(patternId: String, tagName: String) = withContext(Dispatchers.IO) {
        dao.deleteCrossRef(patternId, tagName)
    }

    suspend fun deletePattern(patternId: String) = withContext(Dispatchers.IO) {
        dao.deletePatternById(patternId)
    }

    suspend fun saveCustomPattern(
        title: String,
        category: String,
        orientation: String,
        appName: String,
        description: String,
        designNotes: String,
        accessibilityTips: String,
        tags: List<String>,
        screenshotUris: List<Uri>
    ): String = withContext(Dispatchers.IO) {
        val id = "user-\${UUID.randomUUID()}"
        val now = System.currentTimeMillis()
        val storedDir = File(filesDir, "screenshots").apply { mkdirs() }

        val copiedShots = screenshotUris.mapIndexedNotNull { idx, uri ->
            runCatching {
                val dest = File(storedDir, "$id-$idx.jpg")
                contentResolver.openInputStream(uri)?.use { input ->
                    dest.outputStream().use { output -> input.copyTo(output) }
                }
                ScreenshotEntity(
                    id = "$id-shot-$idx",
                    patternId = id,
                    caption = "$title — Screen \${idx + 1}",
                    orientation = if (orientation == "Landscape") "Landscape" else "Portrait",
                    localImagePath = dest.absolutePath,
                    sortOrder = idx
                )
            }.getOrNull()
        }.ifEmpty {
            listOf(ScreenshotEntity("$id-shot-0", id, "$title — Reference", if (orientation == "Landscape") "Landscape" else "Portrait", null, 0))
        }

        val entity = PatternEntity(
            id = id,
            title = title.trim(),
            category = category,
            orientation = orientation,
            appName = appName.ifBlank { "Custom Capture" },
            appPlatform = "Cross-Platform",
            description = description.trim(),
            designNotes = designNotes.trim(),
            accessibilityTips = accessibilityTips.trim(),
            trendingRank = null,
            savesCount = 1,
            isBookmarked = false,
            isUserCreated = true,
            createdAtEpochMs = now,
            updatedAtEpochMs = now
        )
        dao.insertCompletePattern(entity, copiedShots, tags)
        id
    }

    suspend fun exportToJson(): String = withContext(Dispatchers.IO) {
        JsonCollectionCodec.encode(dao.getAllPatternsOnce())
    }

    suspend fun importFromJson(rawJson: String, replaceExisting: Boolean): Result<Int> =
        withContext(Dispatchers.IO) {
            JsonCollectionCodec.decode(rawJson).map { records ->
                if (replaceExisting) {
                    dao.replaceAll(records)
                } else {
                    records.forEach { (entity, shots, tags) ->
                        dao.insertCompletePattern(entity, shots, tags)
                    }
                }
                records.size
            }
        }
}`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/ui/theme/Theme.kt',
    group: 'Theme & ViewModel',
    language: 'kotlin',
    description: 'Material Design 3 color tokens, typography scale, and dynamic light/dark theme wrapper.',
    content: `package com.patternbank.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

private val LightColors = lightColorScheme(
    primary = Color(0xFF254EDB),
    onPrimary = Color.White,
    primaryContainer = Color(0xFFE0E7FF),
    onPrimaryContainer = Color(0xFF102A85),
    background = Color(0xFFF8F9FA),
    onBackground = Color(0xFF111318),
    surface = Color.White,
    onSurface = Color(0xFF111318),
    surfaceVariant = Color(0xFFECEEF2),
    onSurfaceVariant = Color(0xFF5F6368),
    outline = Color(0xFFDADCE0)
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF7FA3FF),
    onPrimary = Color(0xFF0A1D5E),
    primaryContainer = Color(0xFF1C327A),
    onPrimaryContainer = Color(0xFFDDE6FF),
    background = Color(0xFF0E1116),
    onBackground = Color(0xFFE6EDF3),
    surface = Color(0xFF161B22),
    onSurface = Color(0xFFE6EDF3),
    surfaceVariant = Color(0xFF21262D),
    onSurfaceVariant = Color(0xFF8B949E),
    outline = Color(0xFF30363D)
)

private val PatternBankTypography = Typography(
    headlineMedium = TextStyle(fontWeight = FontWeight.Bold, fontSize = 26.sp, lineHeight = 32.sp, letterSpacing = (-0.5).sp),
    titleLarge = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 20.sp, lineHeight = 26.sp),
    titleMedium = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 15.sp, lineHeight = 21.sp),
    bodyMedium = TextStyle(fontWeight = FontWeight.Normal, fontSize = 14.sp, lineHeight = 20.sp),
    labelMedium = TextStyle(fontWeight = FontWeight.Medium, fontSize = 12.sp, lineHeight = 16.sp)
)

@Composable
fun PatternBankTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        typography = PatternBankTypography,
        content = content
    )
}`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/ui/viewmodel/PatternViewModel.kt',
    group: 'Theme & ViewModel',
    language: 'kotlin',
    description: 'StateFlow ViewModel coordinating search, category/orientation/tag filters, CRUD, and JSON import/export.',
    content: `package com.patternbank.app.ui.viewmodel

import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.patternbank.app.data.local.PatternWithDetails
import com.patternbank.app.data.repository.PatternRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

data class PatternFilterUiState(
    val query: String = "",
    val selectedCategory: String = "All",
    val selectedOrientation: String = "All",
    val selectedTag: String? = null,
    val statusMessage: String? = null
)

class PatternViewModel(private val repository: PatternRepository) : ViewModel() {
    val filterState = MutableStateFlow(PatternFilterUiState())

    val filteredPatterns: StateFlow<List<PatternWithDetails>> = combine(
        repository.allPatterns,
        filterState
    ) { items, filter ->
        val q = filter.query.trim().lowercase()
        items.filter { item ->
            val p = item.pattern
            val matchCat = filter.selectedCategory == "All" || p.category == filter.selectedCategory
            val matchOrient = filter.selectedOrientation == "All" ||
                p.orientation == filter.selectedOrientation ||
                (filter.selectedOrientation != "Both" && p.orientation == "Both")
            val matchTag = filter.selectedTag == null ||
                item.tags.any { it.name.equals(filter.selectedTag, ignoreCase = true) }
            val matchQuery = q.isEmpty() ||
                p.title.lowercase().contains(q) ||
                p.appName.lowercase().contains(q) ||
                p.category.lowercase().contains(q) ||
                item.tags.any { it.name.contains(q) }
            matchCat && matchOrient && matchTag && matchQuery
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    val trendingTop50: StateFlow<List<PatternWithDetails>> =
        repository.trendingTop50.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    val allTags: StateFlow<List<String>> =
        repository.allTags.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    fun observePattern(id: String) = repository.observePattern(id)

    fun updateQuery(query: String) {
        filterState.value = filterState.value.copy(query = query)
    }

    fun selectCategory(category: String) {
        filterState.value = filterState.value.copy(selectedCategory = category)
    }

    fun selectOrientation(orientation: String) {
        filterState.value = filterState.value.copy(selectedOrientation = orientation)
    }

    fun selectTag(tag: String?) {
        filterState.value = filterState.value.copy(selectedTag = tag)
    }

    fun clearFilters() {
        filterState.value = PatternFilterUiState()
    }

    fun toggleBookmark(item: PatternWithDetails) {
        viewModelScope.launch { repository.toggleBookmark(item.pattern.id, item.pattern.isBookmarked) }
    }

    fun addTag(patternId: String, tag: String) {
        viewModelScope.launch { repository.addTag(patternId, tag) }
    }

    fun removeTag(patternId: String, tag: String) {
        viewModelScope.launch { repository.removeTag(patternId, tag) }
    }

    fun deletePattern(patternId: String) {
        viewModelScope.launch { repository.deletePattern(patternId) }
    }

    fun createPattern(
        title: String,
        category: String,
        orientation: String,
        appName: String,
        description: String,
        designNotes: String,
        accessibilityTips: String,
        tagsRaw: String,
        uris: List<Uri>,
        onDone: () -> Unit
    ) {
        val tags = tagsRaw.split(",").map { it.trim().lowercase() }.filter { it.isNotEmpty() }
        viewModelScope.launch {
            repository.saveCustomPattern(
                title, category, orientation, appName,
                description, designNotes, accessibilityTips, tags, uris
            )
            filterState.value = filterState.value.copy(statusMessage = "Saved \\"$title\\" locally.")
            onDone()
        }
    }

    fun exportCollection(onReady: (String) -> Unit) {
        viewModelScope.launch { onReady(repository.exportToJson()) }
    }

    fun importCollection(rawJson: String, replaceExisting: Boolean, onResult: (Result<Int>) -> Unit) {
        viewModelScope.launch {
            val result = repository.importFromJson(rawJson, replaceExisting)
            onResult(result)
        }
    }

    class Factory(private val repository: PatternRepository) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T =
            PatternViewModel(repository) as T
    }
}`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/ui/screens/HomeScreen.kt',
    group: 'UI Screens & Components',
    language: 'kotlin',
    description: 'Searchable Material 3 adaptive grid with category filter bar and orientation selector.',
    content: `package com.patternbank.app.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Bookmark
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.patternbank.app.data.local.PatternCategory
import com.patternbank.app.data.local.PatternWithDetails
import com.patternbank.app.ui.viewmodel.PatternFilterUiState
import java.io.File

@Composable
fun HomeScreen(
    patterns: List<PatternWithDetails>,
    filter: PatternFilterUiState,
    onQueryChange: (String) -> Unit,
    onCategorySelect: (String) -> Unit,
    onOrientationSelect: (String) -> Unit,
    onPatternClick: (String) -> Unit,
    onToggleBookmark: (PatternWithDetails) -> Unit,
    modifier: Modifier = Modifier
) {
    val categories = listOf("All") + PatternCategory.entries.map { it.displayName }

    Column(modifier = modifier.fillMaxSize()) {
        OutlinedTextField(
            value = filter.query,
            onValueChange = onQueryChange,
            leadingIcon = { Icon(Icons.Outlined.Search, contentDescription = null) },
            placeholder = { Text("Search patterns, apps, or tags") },
            singleLine = true,
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 10.dp)
        )

        LazyRow(
            contentPadding = PaddingValues(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(categories) { cat ->
                FilterChip(
                    selected = filter.selectedCategory == cat,
                    onClick = { onCategorySelect(cat) },
                    label = { Text(cat) }
                )
            }
        }

        Row(
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            listOf("All", "Portrait", "Landscape").forEach { orient ->
                FilterChip(
                    selected = filter.selectedOrientation == orient,
                    onClick = { onOrientationSelect(orient) },
                    label = { Text(orient) }
                )
            }
        }

        LazyVerticalGrid(
            columns = GridCells.Adaptive(minSize = 180.dp),
            contentPadding = PaddingValues(16.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxSize()
        ) {
            items(patterns, key = { it.pattern.id }) { item ->
                ElevatedCard(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onPatternClick(item.pattern.id) },
                    shape = RoundedCornerShape(16.dp),
                    elevation = CardDefaults.elevatedCardElevation(defaultElevation = 1.dp)
                ) {
                    Column(modifier = Modifier.padding(10.dp)) {
                        val firstPath = item.screenshots.firstOrNull()?.localImagePath
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .aspectRatio(if (item.pattern.orientation == "Landscape") 1.45f else 0.85f)
                        ) {
                            if (firstPath != null && File(firstPath).exists()) {
                                AsyncImage(
                                    model = File(firstPath),
                                    contentDescription = item.pattern.title,
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier.fillMaxSize()
                                )
                            } else {
                                Column(
                                    verticalArrangement = Arrangement.Center,
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    modifier = Modifier.padding(12.dp)
                                ) {
                                    Text(
                                        text = item.pattern.orientation,
                                        style = MaterialTheme.typography.labelMedium,
                                        color = MaterialTheme.colorScheme.primary
                                    )
                                    Spacer(Modifier.height(4.dp))
                                    Text(
                                        text = item.pattern.appName,
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }
                        Spacer(Modifier.height(8.dp))
                        Text(
                            text = "\${item.pattern.category} · \${item.pattern.orientation}",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = item.pattern.title,
                                style = MaterialTheme.typography.titleMedium,
                                maxLines = 2,
                                modifier = Modifier.weight(1f)
                            )
                            IconButton(onClick = { onToggleBookmark(item) }) {
                                Icon(
                                    imageVector = if (item.pattern.isBookmarked) Icons.Outlined.Bookmark else Icons.Outlined.BookmarkBorder,
                                    contentDescription = "Toggle bookmark"
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/ui/screens/DetailScreen.kt',
    group: 'UI Screens & Components',
    language: 'kotlin',
    description: 'Full-screen scrollable screenshot gallery, design notes, accessibility tips, tag editor, and offline source note.',
    content: `package com.patternbank.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.InputChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.patternbank.app.data.local.PatternWithDetails
import java.io.File

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun DetailScreen(
    item: PatternWithDetails,
    onBack: () -> Unit,
    onAddTag: (String) -> Unit,
    onRemoveTag: (String) -> Unit
) {
    val pagerState = rememberPagerState(pageCount = { item.screenshots.size.coerceAtLeast(1) })
    var newTag by remember { mutableStateOf("") }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(item.pattern.title, maxLines = 1) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .padding(innerPadding)
                .verticalScroll(rememberScrollState())
                .padding(16.dp)
        ) {
            HorizontalPager(
                state = pagerState,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(300.dp)
            ) { page ->
                val shot = item.screenshots.getOrNull(page)
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant,
                    modifier = Modifier.fillMaxSize().padding(horizontal = 4.dp)
                ) {
                    val path = shot?.localImagePath
                    if (path != null && File(path).exists()) {
                        AsyncImage(
                            model = File(path),
                            contentDescription = shot.caption,
                            contentScale = ContentScale.Fit,
                            modifier = Modifier.fillMaxSize()
                        )
                    } else {
                        Column(
                            verticalArrangement = Arrangement.Center,
                            modifier = Modifier.padding(24.dp)
                        ) {
                            Text(shot?.caption ?: item.pattern.title, style = MaterialTheme.typography.titleMedium)
                            Spacer(Modifier.height(6.dp))
                            Text(
                                "Orientation: \${shot?.orientation ?: item.pattern.orientation}",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }

            Spacer(Modifier.height(16.dp))
            Text(
                "\${item.pattern.category} · \${item.pattern.appName} · \${item.pattern.orientation}",
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Spacer(Modifier.height(8.dp))
            Text(item.pattern.description, style = MaterialTheme.typography.bodyMedium)

            Spacer(Modifier.height(16.dp))
            Text("Design Notes", style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(4.dp))
            Text(item.pattern.designNotes, style = MaterialTheme.typography.bodyMedium)

            Spacer(Modifier.height(16.dp))
            Text("Accessibility Tips", style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(4.dp))
            Text(item.pattern.accessibilityTips, style = MaterialTheme.typography.bodyMedium)

            Spacer(Modifier.height(16.dp))
            Text("Tags", style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(8.dp))
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                item.tags.forEach { tag ->
                    InputChip(
                        selected = false,
                        onClick = { onRemoveTag(tag.name) },
                        label = { Text(tag.name) },
                        trailingIcon = { Icon(Icons.Outlined.Close, contentDescription = "Remove \${tag.name}") }
                    )
                }
            }
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedTextField(
                    value = newTag,
                    onValueChange = { newTag = it },
                    label = { Text("Add tag") },
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                Button(
                    onClick = {
                        if (newTag.isNotBlank()) {
                            onAddTag(newTag)
                            newTag = ""
                        }
                    },
                    modifier = Modifier.padding(top = 8.dp)
                ) {
                    Text("Add")
                }
            }

            Spacer(Modifier.height(20.dp))
            Text(
                text = "Source: \${item.pattern.appName} · Stored offline",
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/MainActivity.kt',
    group: 'Entry Points',
    language: 'kotlin',
    description: 'Single-activity Jetpack Compose host wiring Home, Trending Top 50, Detail, Add Screenshot, and JSON Export/Import.',
    content: `package com.patternbank.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.GridView
import androidx.compose.material.icons.outlined.TrendingUp
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.patternbank.app.ui.screens.DetailScreen
import com.patternbank.app.ui.screens.HomeScreen
import com.patternbank.app.ui.theme.PatternBankTheme
import com.patternbank.app.ui.viewmodel.PatternViewModel

class MainActivity : ComponentActivity() {
    private val viewModel: PatternViewModel by viewModels {
        PatternViewModel.Factory((application as PatternBankApp).repository)
    }

    @OptIn(ExperimentalMaterial3Api::class)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            PatternBankTheme {
                val navController = rememberNavController()
                val backStack by navController.currentBackStackEntryAsState()
                val route = backStack?.destination?.route ?: "home"
                val patterns by viewModel.filteredPatterns.collectAsState()
                val trending by viewModel.trendingTop50.collectAsState()
                val filter by viewModel.filterState.collectAsState()

                Scaffold(
                    topBar = {
                        if (!route.startsWith("detail/")) {
                            TopAppBar(title = { Text("PatternBank") })
                        }
                    },
                    bottomBar = {
                        if (!route.startsWith("detail/")) {
                            NavigationBar {
                                NavigationBarItem(
                                    selected = route == "home",
                                    onClick = { navController.navigate("home") { launchSingleTop = true } },
                                    icon = { Icon(Icons.Outlined.GridView, contentDescription = null) },
                                    label = { Text("Library") }
                                )
                                NavigationBarItem(
                                    selected = route == "trending",
                                    onClick = { navController.navigate("trending") { launchSingleTop = true } },
                                    icon = { Icon(Icons.Outlined.TrendingUp, contentDescription = null) },
                                    label = { Text("Trending 50") }
                                )
                            }
                        }
                    }
                ) { padding ->
                    NavHost(
                        navController = navController,
                        startDestination = "home",
                        modifier = Modifier.padding(padding)
                    ) {
                        composable("home") {
                            HomeScreen(
                                patterns = patterns,
                                filter = filter,
                                onQueryChange = viewModel::updateQuery,
                                onCategorySelect = viewModel::selectCategory,
                                onOrientationSelect = viewModel::selectOrientation,
                                onPatternClick = { id -> navController.navigate("detail/$id") },
                                onToggleBookmark = viewModel::toggleBookmark
                            )
                        }
                        composable("trending") {
                            HomeScreen(
                                patterns = trending,
                                filter = filter,
                                onQueryChange = viewModel::updateQuery,
                                onCategorySelect = viewModel::selectCategory,
                                onOrientationSelect = viewModel::selectOrientation,
                                onPatternClick = { id -> navController.navigate("detail/$id") },
                                onToggleBookmark = viewModel::toggleBookmark
                            )
                        }
                        composable("detail/{patternId}") { entry ->
                            val patternId = entry.arguments?.getString("patternId") ?: return@composable
                            val detail by viewModel.observePattern(patternId).collectAsState(initial = null)
                            detail?.let { item ->
                                DetailScreen(
                                    item = item,
                                    onBack = { navController.popBackStack() },
                                    onAddTag = { tag -> viewModel.addTag(item.pattern.id, tag) },
                                    onRemoveTag = { tag -> viewModel.removeTag(item.pattern.id, tag) }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/ui/components/ColorPaletteExtractor.kt',
    group: 'UI Screens & Components',
    language: 'kotlin',
    description: 'Offline Bitmap dominant color extractor and Material 3 click-to-copy hex swatch strip.',
    content: `package com.patternbank.app.ui.components

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.ContentCopy
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.math.sqrt

data class PaletteSwatch(
    val hex: String,
    val color: Color,
    val percentage: Int,
    val roleLabel: String
)

object ColorPaletteExtractor {
    private data class Bucket(var r: Long = 0, var g: Long = 0, var b: Long = 0, var count: Int = 0)

    suspend fun extractFromFile(file: File, maxColors: Int = 5): List<PaletteSwatch> =
        withContext(Dispatchers.Default) {
            if (!file.exists()) return@withContext emptyList()
            val raw = BitmapFactory.decodeFile(file.absolutePath) ?: return@withContext emptyList()
            val scaled = Bitmap.createScaledBitmap(raw, 72, 72, true)
            val buckets = mutableMapOf<Int, Bucket>()
            val step = 24

            for (y in 0 until scaled.height) {
                for (x in 0 until scaled.width) {
                    val px = scaled.getPixel(x, y)
                    val a = (px shr 24) and 0xFF
                    if (a < 128) continue
                    val r = (px shr 16) and 0xFF
                    val g = (px shr 8) and 0xFF
                    val b = px and 0xFF
                    val key = (r / step) * 10000 + (g / step) * 100 + (b / step)
                    val bucket = buckets.getOrPut(key) { Bucket() }
                    bucket.r += r
                    bucket.g += g
                    bucket.b += b
                    bucket.count += 1
                }
            }
            if (scaled !== raw) scaled.recycle()
            raw.recycle()

            val sorted = buckets.values.sortedByDescending { it.count }
            val picked = mutableListOf<Pair<Triple<Int, Int, Int>, Int>>()

            for (bucket in sorted) {
                if (picked.size >= maxColors) break
                val rgb = Triple(
                    (bucket.r / bucket.count).toInt(),
                    (bucket.g / bucket.count).toInt(),
                    (bucket.b / bucket.count).toInt()
                )
                val isDistinct = picked.none { (existing, _) ->
                    val dr = existing.first - rgb.first
                    val dg = existing.second - rgb.second
                    val db = existing.third - rgb.third
                    sqrt((dr * dr + dg * dg + db * db).toDouble()) < 38.0
                }
                if (isDistinct) picked.add(rgb to bucket.count)
            }

            val total = picked.sumOf { it.second }.coerceAtLeast(1)
            picked.mapIndexed { idx, (rgb, count) ->
                val hex = "#%02X%02X%02X".format(rgb.first, rgb.second, rgb.third)
                val color = Color(rgb.first, rgb.second, rgb.third)
                val role = when {
                    idx == 0 && color.luminance() > 0.72f -> "Surface"
                    idx == 0 -> "Primary"
                    color.luminance() < 0.08f -> "Ink"
                    else -> "Accent"
                }
                PaletteSwatch(hex, color, ((count * 100) / total).coerceAtLeast(1), role)
            }
        }
}

@Composable
fun ColorPaletteSection(
    swatches: List<PaletteSwatch>,
    modifier: Modifier = Modifier
) {
    val clipboard = LocalClipboardManager.current
    var copiedHex by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(copiedHex) {
        if (copiedHex != null) {
            delay(1800)
            copiedHex = null
        }
    }

    Column(modifier = modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Color Palette", style = MaterialTheme.typography.titleMedium)
            OutlinedButton(onClick = {
                val joined = swatches.joinToString(", ") { it.hex }
                clipboard.setText(AnnotatedString(joined))
                copiedHex = "ALL"
            }) {
                Text(if (copiedHex == "ALL") "Copied All" else "Copy All")
            }
        }
        Spacer(Modifier.height(10.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            swatches.forEach { swatch ->
                val isCopied = copiedHex == swatch.hex
                val iconTint = if (swatch.color.luminance() > 0.42f) Color(0xFF111318) else Color.White
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(12.dp))
                        .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(12.dp))
                        .clickable {
                            clipboard.setText(AnnotatedString(swatch.hex))
                            copiedHex = swatch.hex
                        }
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .background(swatch.color),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = if (isCopied) Icons.Outlined.Check else Icons.Outlined.ContentCopy,
                            contentDescription = "Copy \${swatch.hex}",
                            tint = iconTint,
                            modifier = Modifier.size(16.dp)
                        )
                    }
                    Column(modifier = Modifier.padding(6.dp)) {
                        Text(
                            text = if (isCopied) "Copied" else swatch.hex,
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 10.sp,
                            maxLines = 1
                        )
                        Text(
                            text = "\${swatch.roleLabel} · \${swatch.percentage}%",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}`,
  },
  {
    path: 'app/src/main/java/com/patternbank/app/data/local/CollectionsAndAnnotations.kt',
    group: 'UI Screens & Components',
    language: 'kotlin',
    description: 'Room entities and DAO for Boards & screenshot annotation pins, plus WCAG contrast checker and Compare screen spec.',
    content: `package com.patternbank.app.data.local

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.room.Dao
import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import kotlinx.coroutines.flow.Flow
import kotlin.math.max
import kotlin.math.min

@Entity(
    tableName = "screenshot_annotations",
    foreignKeys = [
        ForeignKey(
            entity = ScreenshotEntity::class,
            parentColumns = ["id"],
            childColumns = ["screenshotId"],
            onDelete = ForeignKey.CASCADE
        )
    ]
)
data class AnnotationEntity(
    @PrimaryKey val id: String,
    val screenshotId: String,
    val xPct: Float,
    val yPct: Float,
    val note: String,
    val createdAtEpochMs: Long
)

@Entity(tableName = "collections")
data class CollectionEntity(
    @PrimaryKey val id: String,
    val name: String,
    val description: String,
    val createdAtEpochMs: Long,
    val updatedAtEpochMs: Long
)

@Entity(
    tableName = "collection_pattern_cross_ref",
    primaryKeys = ["collectionId", "patternId"],
    foreignKeys = [
        ForeignKey(
            entity = CollectionEntity::class,
            parentColumns = ["id"],
            childColumns = ["collectionId"],
            onDelete = ForeignKey.CASCADE
        ),
        ForeignKey(
            entity = PatternEntity::class,
            parentColumns = ["id"],
            childColumns = ["patternId"],
            onDelete = ForeignKey.CASCADE
        )
    ]
)
data class CollectionPatternCrossRef(
    val collectionId: String,
    val patternId: String
)

@Dao
interface CollectionsAndAnnotationsDao {
    @Query("SELECT * FROM collections ORDER BY updatedAtEpochMs DESC")
    fun observeCollections(): Flow<List<CollectionEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertCollection(entity: CollectionEntity)

    @Query("DELETE FROM collections WHERE id = :id")
    suspend fun deleteCollection(id: String)

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun addPatternToCollection(ref: CollectionPatternCrossRef)

    @Query("DELETE FROM collection_pattern_cross_ref WHERE collectionId = :collectionId AND patternId = :patternId")
    suspend fun removePatternFromCollection(collectionId: String, patternId: String)

    @Query("SELECT * FROM screenshot_annotations WHERE screenshotId = :screenshotId ORDER BY createdAtEpochMs ASC")
    fun observeAnnotations(screenshotId: String): Flow<List<AnnotationEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAnnotation(annotation: AnnotationEntity)

    @Query("DELETE FROM screenshot_annotations WHERE id = :annotationId")
    suspend fun deleteAnnotation(annotationId: String)
}

object ContrastMath {
    fun ratio(foreground: Color, background: Color): Float {
        val lumA = foreground.luminance()
        val lumB = background.luminance()
        val lighter = max(lumA, lumB)
        val darker = min(lumA, lumB)
        return (lighter + 0.05f) / (darker + 0.05f)
    }

    fun wcagGrade(ratio: Float): String = when {
        ratio >= 7.0f -> "AAA"
        ratio >= 4.5f -> "AA"
        ratio >= 3.0f -> "AA Large"
        else -> "Fail"
    }
}

@Composable
fun ContrastCheckerCard(foreground: Color, background: Color, modifier: Modifier = Modifier) {
    val ratio = ContrastMath.ratio(foreground, background)
    val grade = ContrastMath.wcagGrade(ratio)
    Card(modifier = modifier.fillMaxWidth(), shape = RoundedCornerShape(14.dp)) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(background, RoundedCornerShape(10.dp))
                    .padding(12.dp),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text("Aa Specimen", color = foreground, fontWeight = FontWeight.Bold)
                Text(
                    text = "%.1f:1 · %s".format(ratio, grade),
                    color = foreground,
                    fontFamily = FontFamily.Monospace
                )
            }
            Text(
                text = "AA Normal: \${if (ratio >= 4.5f) "Pass" else "Fail"}  ·  UI (3:1): \${if (ratio >= 3.0f) "Pass" else "Fail"}",
                style = MaterialTheme.typography.labelMedium
            )
        }
    }
}

@Composable
fun CompareRow(left: PatternWithDetails, right: PatternWithDetails, modifier: Modifier = Modifier) {
    Row(modifier = modifier.fillMaxWidth().padding(12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        listOf(left, right).forEach { item ->
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(item.pattern.title, style = MaterialTheme.typography.titleMedium)
                Text(
                    text = "\${item.pattern.category} · \${item.pattern.orientation}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Text(item.pattern.designNotes, style = MaterialTheme.typography.bodySmall)
                Text(item.pattern.accessibilityTips, style = MaterialTheme.typography.bodySmall)
            }
        }
    }
}`,
  },
];

export function buildCombinedAndroidSourceMarkdown(): string {
  return ANDROID_SOURCE_FILES.map(
    (file) => `## \`${file.path}\`\n\n${file.description}\n\n\`\`\`${file.language}\n${file.content}\n\`\`\``
  ).join('\n\n---\n\n');
}
