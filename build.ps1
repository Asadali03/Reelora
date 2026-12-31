param([string]$Sdk = $env:ANDROID_HOME, [string]$D8 = "$Sdk\build-tools\36.0.0\lib\d8.jar")
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$tools = "$Sdk\build-tools\34.0.0"
$jar = "$Sdk\platforms\android-34\android.jar"
function Invoke-BuildStep {
    $tool, $arguments = $args
    & $tool @arguments
    if ($LASTEXITCODE) { throw "$tool failed" }
}
& "$PSScriptRoot\dependencies.ps1"
$libraries = (Get-ChildItem build/libs -Filter '*.jar').FullName
$classes = New-Item -ItemType Directory -Path "build/classes-$([guid]::NewGuid())"
Invoke-BuildStep "$tools\aapt.exe" package -f -M AndroidManifest.xml -S res -A assets -I $jar -F build/base.apk
Invoke-BuildStep javac '-g:source,lines' -parameters -encoding UTF-8 --release 8 -classpath "$jar;build/libs/*" -d $classes.FullName Main.java ReeloraPlayer.java UpdateJob.java
Invoke-BuildStep jar cf build/code.jar -C $classes.FullName .
Invoke-BuildStep java -Xmx1024m -cp $D8 com.android.tools.r8.D8 --thread-count 2 --min-api 29 --lib $jar --output build build/code.jar @libraries
Push-Location build
try {
    $dexFiles = @((Get-ChildItem -Filter 'classes*.dex').Name)
    Invoke-BuildStep "$tools\aapt.exe" add base.apk @dexFiles
} finally { Pop-Location }
Invoke-BuildStep "$tools\zipalign.exe" -f 4 build/base.apk build/aligned.apk
if (!(Test-Path build/debug.jks)) {
    Invoke-BuildStep keytool -genkeypair -keystore build/debug.jks -alias androiddebugkey -storepass android -keypass android -keyalg RSA -validity 10000 -dname "CN=Reelora Debug"
}
$signer = "$tools\lib\apksigner.jar"
Invoke-BuildStep java -jar $signer sign --ks build/debug.jks --ks-pass pass:android --out Reelora.apk build/aligned.apk
Invoke-BuildStep java -jar $signer verify --verbose Reelora.apk
