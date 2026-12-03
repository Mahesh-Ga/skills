
param(
    [switch]$Voice,
    [switch]$Stick
)

$ErrorActionPreference = "Stop"

$KIT = $PSScriptRoot

function Say {
    param([string]$Message)
    Write-Host "`n$Message" -ForegroundColor Cyan
}

function Require-Command {
    param(
        [string]$Command,
        [string]$ErrorMessage
    )

    if (-not (Get-Command $Command -ErrorAction SilentlyContinue)) {
        Write-Host $ErrorMessage -ForegroundColor Red
        exit 1
    }
}

# --------------------------------------------------
# Prerequisites
# --------------------------------------------------

Require-Command "ffmpeg" "ffmpeg is missing. Install it using: winget install Gyan.FFmpeg"
Require-Command "npm" "Node.js 18+ is missing. Install it using: winget install OpenJS.NodeJS.LTS"

$PY = Get-Command python -ErrorAction SilentlyContinue

if (-not $PY) {
    $PY = Get-Command python -ErrorAction SilentlyContinue
}

if (-not $PY) {
    Write-Host "python3 is missing" -ForegroundColor Red
    exit 1
}

$PY = $PY.Source

# Check Python version
& $PY -c "import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)"

if ($LASTEXITCODE -ne 0) {
    throw "Python 3.9+ is required."
}

# --------------------------------------------------
# Node dependencies
# --------------------------------------------------

Say "Installing three.js and Playwright into kit/node_modules"

Push-Location $KIT

try {
    npm install --silent --no-audit --no-fund

    if ($LASTEXITCODE -ne 0) {
        throw "npm install failed."
    }

    Say "Installing Playwright Chromium"

    npx --yes playwright install chromium

    if ($LASTEXITCODE -ne 0) {
        throw "Playwright Chromium installation failed."
    }
}
finally {
    Pop-Location
}

# --------------------------------------------------
# GSAP
# --------------------------------------------------

$VENDOR = Join-Path $KIT "vendor"
New-Item -ItemType Directory -Force -Path $VENDOR | Out-Null

$GSAP = Join-Path $VENDOR "gsap.min.js"

if (-not (Test-Path $GSAP) -or (Get-Item $GSAP).Length -eq 0) {

    Say "Fetching GSAP"

    Invoke-WebRequest `
        -Uri "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" `
        -OutFile $GSAP

    if (-not (Test-Path $GSAP)) {
        throw "GSAP download failed."
    }
}

# --------------------------------------------------
# HyperFrames
# --------------------------------------------------

Say "Warming up HyperFrames (first run downloads it)"

npx --yes hyperframes@0.8.34 --version *> $null

if ($LASTEXITCODE -ne 0) {
    Write-Warning "Could not run HyperFrames yet; the first render will retry."
}

# --------------------------------------------------
# Optional Voice setup
# --------------------------------------------------

if ($Voice -or $Stick) {

    $VENV = Join-Path $KIT ".venv"
    $VENV_PY = Join-Path $VENV "Scripts\python.exe"

    if (-not (Test-Path $VENV_PY)) {

        Say "Creating kit/.venv"

        & $PY -m venv $VENV

        if ($LASTEXITCODE -ne 0) {
            throw "Virtual environment creation failed."
        }
    }

    Say "Upgrading pip"

    & $VENV_PY -m pip install -q --upgrade pip

    if ($LASTEXITCODE -ne 0) {
        throw "pip upgrade failed."
    }

    Say "Installing Kokoro and Parakeet dependencies"

    & $VENV_PY -m pip install -q numpy scipy soundfile kokoro-onnx sherpa-onnx

    if ($LASTEXITCODE -ne 0) {
        throw "Python dependency installation failed."
    }

    # Model directory
    $M = Join-Path $KIT "models"

    New-Item -ItemType Directory -Force -Path $M | Out-Null

    Say "Downloading voice and word-timing models (about 1 GB, once)"

    # Kokoro model
    $KOKORO = Join-Path $M "kokoro-v1.0.onnx"

    if (-not (Test-Path $KOKORO) -or (Get-Item $KOKORO).Length -eq 0) {

        Invoke-WebRequest `
            -Uri "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx" `
            -OutFile $KOKORO
    }

    # Kokoro voices
    $VOICES = Join-Path $M "voices-v1.0.bin"

    if (-not (Test-Path $VOICES) -or (Get-Item $VOICES).Length -eq 0) {

        Invoke-WebRequest `
            -Uri "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin" `
            -OutFile $VOICES
    }

    # Parakeet model
    $PARAKEET = Get-ChildItem -Path $M -Directory -Filter "sherpa-onnx-nemo-parakeet*" -ErrorAction SilentlyContinue

    if (-not $PARAKEET) {

        $PARCHIVE = Join-Path $M "p.tar.bz2"

        Invoke-WebRequest `
            -Uri "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2" `
            -OutFile $PARCHIVE

        Say "Extracting Parakeet model"

        tar -xjf $PARCHIVE -C $M

        if ($LASTEXITCODE -ne 0) {
            throw "Parakeet extraction failed."
        }

        Remove-Item $PARCHIVE -Force
    }
}

Say "Ready!"
