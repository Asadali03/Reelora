# Windows PowerShell App Updates dashboard. Requires GitHub CLI and Android Build Tools.
param([string]$Sdk=$env:ANDROID_HOME)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$repo='Asadali03/Reelora'
function Invoke-ReeloraApi([string]$Path) {
    $data=gh api "repos/$repo$Path"
    if ($LASTEXITCODE) {throw 'GitHub request failed. Check gh auth status and your network.'}
    return ($data | ConvertFrom-Json)
}
function Confirm-ReeloraAdmin {
    if (!(Invoke-ReeloraApi '').permissions.admin) {throw 'Sign in with an authorized repository administrator using gh auth login.'}
}
function Get-ReeloraPolicy {
    $file=Invoke-ReeloraApi '/contents/updates.json?ref=main'
    $script:revision=$file.sha
    return ([Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($file.content)) | ConvertFrom-Json)
}
function Publish-ReeloraPolicy {
    Confirm-ReeloraAdmin
    $policy=[ordered]@{}
    foreach ($name in $fields.Keys) { $policy[$name]=$inputs[$name].Text.Trim() }
    foreach ($name in 'build','minimum','bytes') {
        if ($policy[$name] -notmatch '^[0-9]+$') {throw "Enter a whole number for $name"}
        $policy[$name]=[long]$policy[$name]
    }
    $policy.push=$push.Checked
    if ($policy.version -notmatch '^\d+\.\d+(\.\d+)?$' -or !$policy.title -or !$policy.notes) {throw 'Enter a numeric version, title and release notes.'}
    [void][datetime]::ParseExact($policy.date,'yyyy-MM-dd',[cultureinfo]::InvariantCulture)
    if ($policy.minimum -gt $policy.build -or $policy.build -lt 1) {throw 'Minimum build exceeds the release build.'}
    $tag='v'+$policy.version
    $expected="https://github.com/$repo/releases/download/$tag/Reelora.apk"
    if ($policy.url -cne $expected) {throw "Use the official APK URL $expected"}
    $release=Invoke-ReeloraApi "/releases/tags/$tag"
    $asset=$release.assets | Where-Object { $_.name -ceq 'Reelora.apk' }
    if ($release.draft -or $release.prerelease -or !$asset -or $asset.browser_download_url -cne $expected) {throw 'Publish the official stable APK on GitHub first.'}
    if ($policy.bytes -and $asset.size -ne $policy.bytes) {throw "Actual size is $($asset.size) bytes. Enter 0 for automatic size."}
    $policy.bytes=$asset.size
    $policy.sha256=$asset.digest -replace '^sha256:',''
    if (!$Sdk) {throw 'Set ANDROID_HOME or pass -Sdk with the Android SDK directory.'}
    $tools=Join-Path $Sdk 'build-tools/34.0.0'
    $tmp=Join-Path ([IO.Path]::GetTempPath()) ("reelora-"+[guid]::NewGuid()+".apk")
    try {
        Invoke-WebRequest -Uri $expected -OutFile $tmp -UseBasicParsing
        if ((Get-FileHash -LiteralPath $tmp).Hash -ne $policy.sha256) {throw 'APK digest mismatch.'}
        $manifest=& "$tools/aapt.exe" dump badging $tmp
        if ($LASTEXITCODE -or !$manifest[0].StartsWith("package: name='app.reelora.mobile' versionCode='$($policy.build)' versionName='$($policy.version)'")) {throw 'APK identity or build mismatch.'}
        $cert=& java -jar "$tools/lib/apksigner.jar" verify --print-certs $tmp
        if ($LASTEXITCODE -or !($cert -match 'certificate SHA-256 digest: 53682be0e728fddaef0831f512065b898b88ca30888805b9ec3691b10d2de436$')) {throw 'APK signing key mismatch.'}
    } finally {if(Test-Path -LiteralPath $tmp){Remove-Item -LiteralPath $tmp}}
    $json=$policy | ConvertTo-Json
    if ([Text.Encoding]::UTF8.GetByteCount($json) -gt 32768) {throw 'Shorten the release notes.'}
    $content=[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json))
    $response=gh api --method PUT "repos/$repo/contents/updates.json" -f "sha=$revision" -f "content=$content" -f 'branch=main' -f "message=Configure Reelora $tag updates"
    if ($LASTEXITCODE) {throw 'Could not save. Reload the dashboard to check for concurrent changes.'}
    $script:revision=($response | ConvertFrom-Json).content.sha
    $inputs.bytes.Text=[string]$asset.size
    if ($policy.push -and $policy.status -eq 'published' -and $previous.build -lt $policy.build) {
        try {
            Invoke-RestMethod -Method Post -Uri 'https://ntfy.sh/reelora-Asadali03-releases-18c229b4' -Headers @{Title="Reelora $tag available";Click="https://github.com/$repo/releases/tag/$tag"} -Body 'Open Reelora to check the release and update.' -TimeoutSec 15 | Out-Null
        } catch {throw 'Release policy saved. Push delivery failed. Background checks remain enabled.'}
    }
    $script:previous=[pscustomobject]$policy
}
Confirm-ReeloraAdmin
$previous=Get-ReeloraPolicy
$form=New-Object Windows.Forms.Form
$form.Text='REELORA   /   Admin   /   App Updates'
$form.Size=New-Object Drawing.Size(760,850)
$form.AutoScroll=$true
$form.BackColor=[Drawing.ColorTranslator]::FromHtml('#080811')
$form.ForeColor=[Drawing.Color]::White
$form.Font=New-Object Drawing.Font('Segoe UI',10)
$fields=[ordered]@{version='Latest version';build='Latest build';minimum='Minimum supported';title='Update title';notes="What's new";features='Features';fixes='Bug fixes';performance='Performance';date='Date (yyyy-MM-dd)';bytes='Bytes (0 = auto)';url='Official APK URL';mode='Update mode';status='Release status'}
$inputs=@{}
$y=20
foreach($key in $fields.Keys){
    $label=New-Object Windows.Forms.Label
    $label.Text=$fields[$key]
    $label.SetBounds(20,$y,185,30)
    $form.Controls.Add($label)
    $height=30
    if($key -in 'mode','status'){
        $box=New-Object Windows.Forms.ComboBox
        $box.DropDownStyle='DropDownList'
        if($key -eq 'mode'){$box.Items.AddRange(@('optional','mandatory'))}
        else{$box.Items.AddRange(@('published','paused'))}
    }else{
        $box=New-Object Windows.Forms.TextBox
        if($key -in 'notes','features','fixes','performance'){$box.Multiline=$true;$height=64;$box.ScrollBars='Vertical'}
    }
    $box.Text=[string]$previous.$key
    $box.BackColor=[Drawing.ColorTranslator]::FromHtml('#18152B')
    $box.ForeColor=[Drawing.Color]::White
    $box.SetBounds(210,$y,500,$height)
    $form.Controls.Add($box)
    $inputs[$key]=$box
    $y+=$height+10
}
$push=New-Object Windows.Forms.CheckBox
$push.Text='Push alerts for new releases'
$push.Checked=$previous.push
$push.SetBounds(20,$y,310,42)
$form.Controls.Add($push)
$publish=New-Object Windows.Forms.Button
$publish.Text='Verify APK and save policy'
$publish.BackColor=[Drawing.ColorTranslator]::FromHtml('#7635DC')
$publish.SetBounds(370,$y,340,42)
$publish.Add_Click({
    $publish.Enabled=$false
    try{Publish-ReeloraPolicy;[void][Windows.Forms.MessageBox]::Show('Update policy saved.')}
    catch{[void][Windows.Forms.MessageBox]::Show($_.Exception.Message)}
    finally{$publish.Enabled=$true}
})
$form.Controls.Add($publish)
[void]$form.ShowDialog()
