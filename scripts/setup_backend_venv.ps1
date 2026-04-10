$ErrorActionPreference = "Stop"

Write-Host "Setting up backend virtual environment..."

$repoRoot = Split-Path -Parent $PSScriptRoot
$backendPath = Join-Path $repoRoot "src\\backend"
$venvPath = Join-Path $backendPath ".venv"

if (-not (Test-Path $venvPath)) {
    python -m venv $venvPath
}

$pythonExe = Join-Path $venvPath "Scripts\\python.exe"

& $pythonExe -m pip install --upgrade pip
Push-Location $backendPath
try {
    & $pythonExe -m pip install -e ".[dev]"
}
finally {
    Pop-Location
}

Write-Host "Done. Activate with: .\\src\\backend\\.venv\\Scripts\\Activate.ps1"
Write-Host "Then run tests with: pytest"
