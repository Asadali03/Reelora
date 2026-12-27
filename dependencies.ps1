$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$directory = Join-Path $PSScriptRoot 'build/libs'
New-Item -ItemType Directory -Force $directory | Out-Null

function Get-PlayerLibrary($group, $artifact, $version, $extension = 'aar') {
    $destination = Join-Path $directory "$artifact-$version.jar"
    if (Test-Path $destination) { return }
    $repo = if ($group.StartsWith('androidx')) {
        'https://dl.google.com/dl/android/maven2'
    } else {
        'https://repo.maven.apache.org/maven2'
    }
    $path = $group.Replace('.', '/')
    $url = "$repo/$path/$artifact/$version/$artifact-$version.$extension"
    $temp = "$destination.part"
    curl.exe -fsSL --retry 2 --max-time 60 $url -o $temp
    if ($LASTEXITCODE) { throw "Download failed for $artifact" }
    if ($extension -eq 'jar') {
        Move-Item -LiteralPath $temp -Destination $destination
        return
    }
    $archive = [IO.Compression.ZipFile]::OpenRead($temp)
    try {
        [IO.Compression.ZipFileExtensions]::ExtractToFile($archive.GetEntry('classes.jar'),$destination)
    } finally {
        $archive.Dispose()
    }
    Remove-Item -LiteralPath $temp
}

foreach ($module in 'common','container','decoder','datasource','database','extractor','exoplayer','exoplayer-hls','exoplayer-dash') {
    Get-PlayerLibrary androidx.media3 "media3-$module" 1.4.1
}
Get-PlayerLibrary androidx.annotation annotation 1.3.0 jar
Get-PlayerLibrary androidx.annotation annotation-experimental 1.3.1
Get-PlayerLibrary androidx.collection collection 1.2.0 jar
Get-PlayerLibrary androidx.core core 1.8.0
Get-PlayerLibrary androidx.exifinterface exifinterface 1.3.6
Get-PlayerLibrary com.google.guava guava 33.0.0-android jar
Get-PlayerLibrary com.google.guava failureaccess 1.0.2 jar
