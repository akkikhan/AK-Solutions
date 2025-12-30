import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';

const execAsync = promisify(exec);

interface AndroidProjectConfig {
  name: string;
  packageName: string;
  minSdk: number;
  targetSdk: number;
  screens: Array<{ name: string; type: string }>;
  permissions: string[];
  code: string;
  manifest: string;
  gradle: string;
}

export class AndroidBuilder {
  private sdkRoot: string;
  private projectsDir: string;

  constructor() {
    // Try to find Android SDK
    const possiblePaths = [
      process.env.ANDROID_HOME,
      process.env.ANDROID_SDK_ROOT,
      path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk'),
      path.join(process.env.HOME || '', 'Library', 'Android', 'sdk'), // macOS
      path.join(process.env.HOME || '', 'Android', 'Sdk'), // Linux
    ].filter(Boolean) as string[];

    this.sdkRoot = possiblePaths.find(p => {
      try {
        return fs.access(path.join(p, 'platform-tools', 'adb')).then(() => true).catch(() => false);
      } catch {
        return false;
      }
    }) || possiblePaths[0] || '';

    this.projectsDir = path.join(process.cwd(), '.android-projects');
  }

  async checkSDK(): Promise<boolean> {
    if (!this.sdkRoot) {
      return false;
    }

    try {
      const adbPath = path.join(this.sdkRoot, 'platform-tools', 'adb');
      await fs.access(adbPath);
      return true;
    } catch {
      return false;
    }
  }

  async createProject(config: AndroidProjectConfig): Promise<string> {
    const projectName = config.name.toLowerCase().replace(/\s+/g, '-');
    const projectPath = path.join(this.projectsDir, projectName);
    const timestamp = Date.now();
    const projectId = `${projectName}-${timestamp}`;
    const finalPath = path.join(this.projectsDir, projectId);

    // Create project structure
    await fs.mkdir(finalPath, { recursive: true });
    await fs.mkdir(path.join(finalPath, 'app', 'src', 'main', 'java', ...config.packageName.split('.')), { recursive: true });
    await fs.mkdir(path.join(finalPath, 'app', 'src', 'main', 'res', 'layout'), { recursive: true });
    await fs.mkdir(path.join(finalPath, 'app', 'src', 'main', 'res', 'values'), { recursive: true });
    await fs.mkdir(path.join(finalPath, 'app', 'src', 'main', 'res', 'mipmap-hdpi'), { recursive: true });
    await fs.mkdir(path.join(finalPath, 'gradle', 'wrapper'), { recursive: true });

    // Write AndroidManifest.xml
    await fs.writeFile(
      path.join(finalPath, 'app', 'src', 'main', 'AndroidManifest.xml'),
      config.manifest
    );

    // Write MainActivity.kt
    const packagePath = path.join(finalPath, 'app', 'src', 'main', 'java', ...config.packageName.split('.'));
    await fs.writeFile(
      path.join(packagePath, 'MainActivity.kt'),
      config.code
    );

    // Write build.gradle.kts
    await fs.writeFile(
      path.join(finalPath, 'app', 'build.gradle.kts'),
      config.gradle
    );

    // Write settings.gradle.kts
    await fs.writeFile(
      path.join(finalPath, 'settings.gradle.kts'),
      `rootProject.name = "${config.name}"`
    );

    // Write root build.gradle.kts
    await fs.writeFile(
      path.join(finalPath, 'build.gradle.kts'),
      `plugins {
    id("com.android.application") version "8.1.0" apply false
    id("org.jetbrains.kotlin.android") version "1.9.0" apply false
}`
    );

    // Write gradle.properties
    await fs.writeFile(
      path.join(finalPath, 'gradle.properties'),
      `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.enableJetifier=true`
    );

    // Write gradle wrapper files
    await fs.writeFile(
      path.join(finalPath, 'gradle', 'wrapper', 'gradle-wrapper.properties'),
      `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.0-bin.zip
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists`
    );

    // Create basic strings.xml
    await fs.writeFile(
      path.join(finalPath, 'app', 'src', 'main', 'res', 'values', 'strings.xml'),
      `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${config.name}</string>
</resources>`
    );

    return finalPath;
  }

  async buildAPK(projectPath: string): Promise<string> {
    if (!await this.checkSDK()) {
      throw new Error('Android SDK not found. Please run setup-android-sdk.ps1 first.');
    }

    // Check if Gradle is installed
    let gradleCommand = 'gradle';
    try {
      await execAsync('gradle --version');
    } catch {
      // Try gradlew if gradle is not available
      const gradleWrapper = process.platform === 'win32' 
        ? path.join(projectPath, 'gradlew.bat')
        : path.join(projectPath, 'gradlew');
      
      const wrapperExists = await fs.access(gradleWrapper).then(() => true).catch(() => false);
      if (!wrapperExists) {
        throw new Error('Gradle not found. Please install Gradle or run setup-android-sdk.ps1 to set up the build environment.');
      }
      
      gradleCommand = process.platform === 'win32' 
        ? path.join(projectPath, 'gradlew.bat')
        : path.join(projectPath, './gradlew');
    }

    // Build APK
    const buildCommand = process.platform === 'win32'
      ? `cd /d "${projectPath}" && "${gradleCommand}" assembleDebug`
      : `cd "${projectPath}" && chmod +x gradlew 2>/dev/null; "${gradleCommand}" assembleDebug`;

    try {
      const { stdout, stderr } = await execAsync(buildCommand, {
        env: {
          ...process.env,
          ANDROID_HOME: this.sdkRoot,
          ANDROID_SDK_ROOT: this.sdkRoot,
        },
        maxBuffer: 10 * 1024 * 1024, // 10MB
        cwd: projectPath,
      });

      // Find the generated APK
      const apkPath = path.join(
        projectPath,
        'app',
        'build',
        'outputs',
        'apk',
        'debug',
        'app-debug.apk'
      );

      const apkExists = await fs.access(apkPath).then(() => true).catch(() => false);
      if (!apkExists) {
        // Check alternative location
        const altApkPath = path.join(projectPath, 'app-debug.apk');
        const altExists = await fs.access(altApkPath).then(() => true).catch(() => false);
        if (altExists) {
          return altApkPath;
        }
        throw new Error('APK build failed. Build output: ' + (stdout || stderr || 'No output'));
      }

      return apkPath;
    } catch (error: any) {
      throw new Error(`Build failed: ${error.message}. Make sure Android SDK and Gradle are properly installed.`);
    }
  }

  private async createGradleWrapper(projectPath: string): Promise<void> {
    // For now, we'll use a simple approach - download Gradle wrapper
    // In production, you'd want to bundle the wrapper or download it properly
    const wrapperScript = process.platform === 'win32'
      ? `@echo off
set DIRNAME=%~dp0
if "%DIRNAME%" == "" set DIRNAME=.
set APP_BASE_NAME=%~n0
set APP_HOME=%DIRNAME%

@rem Add default JVM options here. You can also use JAVA_OPTS and GRADLE_OPTS to pass JVM options to this script.
set DEFAULT_JVM_OPTS="-Xmx64m" "-Xms64m"

@rem Find java.exe
if defined JAVA_HOME goto findJavaFromJavaHome

set JAVA_EXE=java.exe
%JAVA_EXE% -version >NUL 2>&1
if "%ERRORLEVEL%" == "0" goto execute

echo.
echo ERROR: JAVA_HOME is not set and no 'java' command could be found in your PATH.
echo.
echo Please set the JAVA_HOME variable in your environment to match the
echo location of your Java installation.

goto fail

:findJavaFromJavaHome
set JAVA_HOME=%JAVA_HOME:"=%
set JAVA_EXE=%JAVA_HOME%/bin/java.exe

if exist "%JAVA_EXE%" goto execute

echo.
echo ERROR: JAVA_HOME is set to an invalid directory: %JAVA_HOME%
echo.
echo Please set the JAVA_HOME variable in your environment to match the
echo location of your Java installation.

goto fail

:execute
@rem Setup the command line

set CLASSPATH=%APP_HOME%\gradle\wrapper\gradle-wrapper.jar


@rem Execute Gradle
"%JAVA_EXE%" %DEFAULT_JVM_OPTS% %JAVA_OPTS% %GRADLE_OPTS% "-Dorg.gradle.appname=%APP_BASE_NAME%" -classpath "%CLASSPATH%" org.gradle.wrapper.GradleWrapperMain %*

:end
@rem End local scope for the variables with windows NT shell
if "%ERRORLEVEL%"=="0" goto mainEnd

:fail
rem Set variable GRADLE_EXIT_CONSOLE if you need the _script_ return code instead of
rem the _cmd.exe /c_ return code!
if not "" == "%GRADLE_EXIT_CONSOLE%" exit 1
exit /b 1

:mainEnd
if "%OS%"=="Windows_NT" endlocal

:omega`
      : `#!/bin/sh

# Gradle wrapper script (simplified)
exec java -jar "$(dirname "$0")/gradle/wrapper/gradle-wrapper.jar" "$@"`;

    await fs.writeFile(
      path.join(projectPath, process.platform === 'win32' ? 'gradlew.bat' : 'gradlew'),
      wrapperScript
    );

    // Download gradle-wrapper.jar (simplified - in production use proper download)
    // For now, we'll require Gradle to be installed system-wide
  }

  async cleanup(projectPath: string): Promise<void> {
    try {
      await fs.rm(projectPath, { recursive: true, force: true });
    } catch (error) {
      console.error('Cleanup failed:', error);
    }
  }
}

