$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Tooling = Join-Path $RepoRoot ".tooling"

$Dirs = @(
    (Join-Path $Tooling "tmp"),
    (Join-Path $Tooling "composer-cache"),
    (Join-Path $Tooling "npm-cache"),
    (Join-Path $Tooling "uv-cache"),
    (Join-Path $Tooling "python"),
    (Join-Path $Tooling "uv-tools"),
    (Join-Path $Tooling "uv")
)

foreach ($Dir in $Dirs) {
    if (-not (Test-Path $Dir)) {
        New-Item -ItemType Directory -Path $Dir -Force | Out-Null
    }
}

$env:TEMP = Join-Path $Tooling "tmp"
$env:TMP = Join-Path $Tooling "tmp"
$env:COMPOSER_CACHE_DIR = Join-Path $Tooling "composer-cache"
$env:npm_config_cache = Join-Path $Tooling "npm-cache"
$env:UV_CACHE_DIR = Join-Path $Tooling "uv-cache"
$env:UV_PYTHON_INSTALL_DIR = Join-Path $Tooling "python"
$env:UV_TOOL_DIR = Join-Path $Tooling "uv-tools"
$env:PGDATA = Join-Path $Tooling "pgdata"

$ExtraPaths = @(
    (Join-Path $Tooling "uv"),
    (Join-Path $Tooling "pgsql\bin")
)

foreach ($ExtraPath in $ExtraPaths) {
    if ($env:PATH -notlike "*$ExtraPath*") {
        $env:PATH = "$ExtraPath;$env:PATH"
    }
}
