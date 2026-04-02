# Runs the main template smoke tests:
# mode bootstraps, mock checkout, and one dev checkout against YooKassa test mode.

. "$PSScriptRoot\lib.ps1"

function Test-ModeSmoke {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ModeName,

        [Parameter(Mandatory = $true)]
        [string]$ScriptPath,

        [Parameter(Mandatory = $true)]
        [bool]$ExpectSmee
    )

    Stop-SmeeProcesses
    & $ScriptPath
    Start-Sleep -Seconds 2

    $configResponse = Wait-HttpOk -Url "http://127.0.0.1:8080/api/public-config"
    $plansResponse = Wait-HttpOk -Url "http://127.0.0.1:8080/api/plans"
    $frontendResponse = Wait-HttpOk -Url "http://127.0.0.1:5173"

    $config = $configResponse.Content | ConvertFrom-Json
    $plans = $plansResponse.Content | ConvertFrom-Json
    $smeeRunning = (Get-SmeeProcessCount) -gt 0

    return [PSCustomObject]@{
        test = "$ModeName mode bootstrap"
        passed = $config.mode -eq $ModeName -and $plans.Count -eq 4 -and $frontendResponse.StatusCode -eq 200 -and $smeeRunning -eq $ExpectSmee
        details = [PSCustomObject]@{
            backendMode = $config.mode
            planCount = $plans.Count
            frontendStatus = $frontendResponse.StatusCode
            smeeRunning = $smeeRunning
            smeeExpected = $ExpectSmee
        }
    }
}

function Test-MockCheckout {
    $email = "smoke-mock-{0}@example.test" -f ([DateTimeOffset]::UtcNow.ToUnixTimeSeconds())
    $payload = @{
        planCode = "starter"
        fullName = "Smoke Mock"
        email = $email
    } | ConvertTo-Json

    $response = Invoke-RestMethod -Uri "http://127.0.0.1:8080/api/checkout" -Method Post -ContentType "application/json" -Body $payload

    return [PSCustomObject]@{
        test = "mock checkout"
        passed = $response.mock -eq $true -and $response.paymentId -like "mock-*" -and $response.checkoutUrl -like "https://yookassa.ru/checkout/mock/*"
        details = [PSCustomObject]@{
            mock = $response.mock
            paymentId = $response.paymentId
            checkoutUrl = $response.checkoutUrl
        }
    }
}

function Test-DevCheckout {
    $email = "smoke-dev-{0}@example.test" -f ([DateTimeOffset]::UtcNow.ToUnixTimeSeconds())
    $payload = @{
        planCode = "starter"
        fullName = "Smoke Dev"
        email = $email
    } | ConvertTo-Json

    try {
        $response = Invoke-RestMethod -Uri "http://127.0.0.1:8080/api/checkout" -Method Post -ContentType "application/json" -Body $payload
        $passed = $response.mock -eq $false -and (
            $response.checkoutUrl -like "https://*.yookassa.ru/*" -or
            $response.checkoutUrl -like "https://yookassa.ru/*" -or
            $response.checkoutUrl -like "https://*.yoomoney.ru/*" -or
            $response.checkoutUrl -like "https://yoomoney.ru/*"
        )

        return [PSCustomObject]@{
            test = "dev checkout"
            passed = $passed
            details = [PSCustomObject]@{
                mock = $response.mock
                paymentId = $response.paymentId
                checkoutUrl = $response.checkoutUrl
            }
        }
    } catch {
        return [PSCustomObject]@{
            test = "dev checkout"
            passed = $false
            details = [PSCustomObject]@{
                error = $_.Exception.Message
            }
        }
    }
}

$projectRoot = Get-ProjectRoot
$results = @()

$results += Test-ModeSmoke -ModeName "mock" -ScriptPath (Join-Path $projectRoot "scripts\start-mock.ps1") -ExpectSmee $false
$results += Test-MockCheckout
$results += Test-ModeSmoke -ModeName "dev" -ScriptPath (Join-Path $projectRoot "scripts\start-dev.ps1") -ExpectSmee $true
$results += Test-DevCheckout
$results += Test-ModeSmoke -ModeName "prod" -ScriptPath (Join-Path $projectRoot "scripts\start-prod.ps1") -ExpectSmee $true

$failed = @($results | Where-Object { -not $_.passed })
$results | ConvertTo-Json -Depth 6

if ($failed.Count -gt 0) {
    throw ("Smoke tests failed: " + (($failed | ForEach-Object { $_.test }) -join ", "))
}
