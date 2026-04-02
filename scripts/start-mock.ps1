# Starts the template in pure mock mode.
# Use this when you only want to preview the UI without contacting YooKassa.

& "$PSScriptRoot\start-app.ps1" -Profile "mock" -FrontendScript "dev:mock"
