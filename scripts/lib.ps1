# Shared helpers for local template runs and smoke tests.

function Get-ProjectRoot {
    return (Split-Path $PSScriptRoot -Parent)
}

function Load-ProjectEnv {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ProjectRoot
    )

    $envFile = Join-Path $ProjectRoot ".env"
    if (-not (Test-Path $envFile)) {
        return
    }

    Get-Content $envFile | ForEach-Object {
        if ($_ -match '^[^#].+=') {
            $name, $value = $_ -split '=', 2
            Set-Item -Path "Env:$name" -Value $value
        }
    }
}

function Get-MavenCommand {
    $mavenCmd = (Get-Command mvn.cmd -ErrorAction SilentlyContinue).Source
    if ($mavenCmd) {
        return $mavenCmd
    }

    $fallbackMaven = "C:\Program Files\JetBrains\IntelliJ IDEA 2026.1\plugins\maven\lib\maven3\bin\mvn.cmd"
    if (Test-Path $fallbackMaven) {
        return $fallbackMaven
    }

    throw "Maven not found. Install Maven or add mvn.cmd to PATH."
}

function Stop-Listener {
    param(
        [Parameter(Mandatory = $true)]
        [int]$Port
    )

    $listener = Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($listener) {
        Stop-Process -Id $listener.OwningProcess -Force -ErrorAction SilentlyContinue
        Start-Sleep -Seconds 1
    }
}

function Ensure-FrontendDependencies {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FrontendRoot
    )

    if (-not (Test-Path (Join-Path $FrontendRoot "node_modules"))) {
        Set-Location $FrontendRoot
        npm install
    }
}

function Start-ServiceWindow {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Command
    )

    Start-Process powershell -ArgumentList "-NoExit", "-Command", $Command
}

function Start-BackendWindow {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ProjectRoot,

        [Parameter(Mandatory = $true)]
        [string]$Profile,

        [Parameter(Mandatory = $true)]
        [string]$MavenCommand
    )

    $command = @"
& {
    Set-Location '$ProjectRoot'
    . '$ProjectRoot\scripts\lib.ps1'
    Load-ProjectEnv -ProjectRoot '$ProjectRoot'
    & '$MavenCommand' spring-boot:run '-Dspring-boot.run.profiles=$Profile'
}
"@

    Start-ServiceWindow -Command $command
}

function Start-FrontendWindow {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ProjectRoot,

        [Parameter(Mandatory = $true)]
        [string]$NpmScript
    )

    $frontendRoot = Join-Path $ProjectRoot "frontend"
    $command = @"
& {
    Set-Location '$frontendRoot'
    . '$ProjectRoot\scripts\lib.ps1'
    Ensure-FrontendDependencies -FrontendRoot '$frontendRoot'
    npm run $NpmScript
}
"@

    Start-ServiceWindow -Command $command
}

function Start-SmeeWindow {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ProjectRoot
    )

    $command = @"
& {
    Set-Location '$ProjectRoot'
    . '$ProjectRoot\scripts\lib.ps1'
    Load-ProjectEnv -ProjectRoot '$ProjectRoot'
    if ([string]::IsNullOrWhiteSpace(`$env:YOOKASSA_WEBHOOK_FORWARD_URL)) {
        Write-Host 'YOOKASSA_WEBHOOK_FORWARD_URL is empty, smee-client is skipped.'
        return
    }
    npx --yes smee-client --url `$env:YOOKASSA_WEBHOOK_FORWARD_URL --target 'http://127.0.0.1:8080/api/webhooks/yookassa'
}
"@

    Start-ServiceWindow -Command $command
}

function Wait-HttpOk {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Url,
        [int]$Attempts = 40,
        [int]$DelayMs = 1000
    )

    for ($attempt = 0; $attempt -lt $Attempts; $attempt++) {
        try {
            return Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5
        } catch {
            Start-Sleep -Milliseconds $DelayMs
        }
    }

    throw "Timed out waiting for $Url"
}

function Stop-SmeeProcesses {
    Get-CimInstance Win32_Process -Filter "name = 'node.exe'" | Where-Object {
        $_.CommandLine -like '*smee-client*'
    } | ForEach-Object {
        Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
    }
}

function Get-SmeeProcessCount {
    return (Get-CimInstance Win32_Process -Filter "name = 'node.exe'" | Where-Object {
        $_.CommandLine -like '*smee-client*'
    } | Measure-Object).Count
}
