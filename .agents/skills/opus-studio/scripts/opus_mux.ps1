param(
    [Parameter(Mandatory = $true)]
    [string]$Video,

    [Parameter(Mandatory = $true)]
    [string]$Audio,

    [Parameter(Mandatory = $true)]
    [string]$Out,

    [int]$Fps = 24,
    [double]$Grain = 2
)

$ErrorActionPreference = "Stop"

$libHome = if ($env:LEMO_OPUSCAR_HOME) { $env:LEMO_OPUSCAR_HOME } else { Join-Path $env:USERPROFILE "lemo-opuscar" }
$muxSh = Join-Path $libHome "core\render\mux.sh"
$lemoSh = Join-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) "lemo-opuscar\scripts\lemo-sh.ps1"

if (-not (Test-Path $muxSh)) {
    Write-Error "Lemo-Opuscar mux.sh not found at $muxSh. Run lemo-opuscar setup first."
    exit 1
}
if (-not (Test-Path $lemoSh)) {
    Write-Error "lemo-sh.ps1 not found at $lemoSh."
    exit 1
}

$vAbs = [System.IO.Path]::GetFullPath($Video)
$aAbs = [System.IO.Path]::GetFullPath($Audio)
$oAbs = [System.IO.Path]::GetFullPath($Out)

& powershell -ExecutionPolicy Bypass -File $lemoSh $muxSh $vAbs $aAbs $oAbs "$Fps" "$Grain"
exit $LASTEXITCODE
