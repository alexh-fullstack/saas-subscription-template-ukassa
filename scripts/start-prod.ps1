# Starts the template in placeholder "prod" mode.
# In this repository it stays intentionally demo-safe and uses the same local-first assumptions as dev.

& "$PSScriptRoot\start-app.ps1" -Profile "prod" -FrontendScript "dev:prod" -EnableSmee
