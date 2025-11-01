# Script para iniciar todos os microservicos
# Execute: .\start-all-services.ps1

Write-Host "Iniciando todos os microservicos..." -ForegroundColor Green
Write-Host ""

$services = @(
    @{Name="Auth Service"; Port=3001; Path="auth-service"},
    @{Name="Usuarios Service"; Port=3002; Path="usuarios-service"},
    @{Name="Unidades Service"; Port=3003; Path="unidades-service"},
    @{Name="Produtos Service"; Port=3004; Path="produtos-service"},
    @{Name="Movimentacoes Service"; Port=3005; Path="movimentacoes-service"},
    @{Name="Relatorios Service"; Port=3006; Path="relatorios-service"},
    @{Name="API Gateway"; Port=3000; Path="api-gateway"}
)

foreach ($service in $services) {
    Write-Host "Iniciando $($service.Name) na porta $($service.Port)..." -ForegroundColor Cyan
    
    $path = "c:\Users\Lucas\Documents\Trabalhos Faculdade\api-estoqueraiz\microservicos-api\$($service.Path)"
    
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$path'; npm run start:dev"
    
    Start-Sleep -Seconds 2
}

Write-Host ""
Write-Host "Todos os servicos foram iniciados!" -ForegroundColor Green
Write-Host ""
Write-Host "Servicos disponiveis:" -ForegroundColor Yellow
Write-Host "  - Auth Service:          http://localhost:3001" -ForegroundColor White
Write-Host "  - Usuarios Service:      http://localhost:3002" -ForegroundColor White
Write-Host "  - Unidades Service:      http://localhost:3003" -ForegroundColor White
Write-Host "  - Produtos Service:      http://localhost:3004" -ForegroundColor White
Write-Host "  - Movimentacoes Service: http://localhost:3005" -ForegroundColor White
Write-Host "  - Relatorios Service:    http://localhost:3006" -ForegroundColor White
Write-Host "  - API Gateway:           http://localhost:3000" -ForegroundColor Green
Write-Host ""
Write-Host "Use o API Gateway (porta 3000) para todas as requisicoes!" -ForegroundColor Green
