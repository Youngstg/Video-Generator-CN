param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$ScriptPath,

    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$ScriptArgs
)

$ErrorActionPreference = "Stop"

# Locate Git sh.exe
$shCandidates = @(
    (Get-Command sh -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source -ErrorAction SilentlyContinue),
    "$env:LOCALAPPDATA\Programs\Git\usr\bin\sh.exe",
    "$env:LOCALAPPDATA\Programs\Git\bin\sh.exe",
    "C:\Program Files\Git\bin\sh.exe",
    "C:\Program Files\Git\usr\bin\sh.exe",
    "C:\Program Files (x86)\Git\bin\sh.exe"
) | Where-Object { $_ -and (Test-Path $_) }

$shExe = $shCandidates | Select-Object -First 1
if (-not $shExe) {
    Write-Error "Could not find sh.exe (Git for Windows). Please install Git for Windows."
    exit 1
}

if (-not $env:LEMO_OPUSCAR_HOME) {
    $env:LEMO_OPUSCAR_HOME = Join-Path $env:USERPROFILE "lemo-opuscar"
}

function Convert-ToMsysPath([string]$winPath) {
    $full = [System.IO.Path]::GetFullPath($winPath)
    if ($full -match '^([A-Za-z]):\\(.*)$') {
        $drive = $matches[1].ToLower()
        $rest = $matches[2] -replace '\\', '/'
        return "/$drive/$rest"
    }
    return ($full -replace '\\', '/')
}

$shimsDir = Join-Path $PSScriptRoot "shims"
$runnerSh = Join-Path $PSScriptRoot "run.sh"

$env:LEMO_SHIMS = Convert-ToMsysPath $shimsDir
$env:LEMO_SCRIPT = Convert-ToMsysPath $ScriptPath
$env:PYTHONUTF8 = "1"
$env:PYTHONIOENCODING = "utf-8"

& $shExe $runnerSh @ScriptArgs
exit $LASTEXITCODE
