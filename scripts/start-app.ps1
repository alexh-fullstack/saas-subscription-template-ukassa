param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("mock", "dev", "prod")]
    [string]$Profile,

    [Parameter(Mandatory = $true)]
    [string]$FrontendScript,

    [switch]$EnableSmee
)

# Orchestrates the local demo template. This is intentionally not a production deploy script.

. "$PSScriptRoot\lib.ps1"

$projectRoot = Get-ProjectRoot
$mavenCommand = Get-MavenCommand

Stop-Listener -Port 8080
Stop-Listener -Port 5173

Start-BackendWindow -ProjectRoot $projectRoot -Profile $Profile -MavenCommand $mavenCommand
Start-FrontendWindow -ProjectRoot $projectRoot -NpmScript $FrontendScript

if ($EnableSmee) {
    Start-SmeeWindow -ProjectRoot $projectRoot
}
