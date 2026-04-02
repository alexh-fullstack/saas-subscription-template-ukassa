# Starts the template in local development mode.
# This mode is the main way to test YooKassa checkout and optional smee-client webhook forwarding.

& "$PSScriptRoot\start-app.ps1" -Profile "dev" -FrontendScript "dev:dev" -EnableSmee
