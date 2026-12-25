# ============================================================
#  VoteChain — Run Script (PowerShell) — SQL Server edition
#  Run this from the project root:  .\run.ps1
# ============================================================

$ProjectRoot = $PSScriptRoot
$OutDir      = "$ProjectRoot\out"
$LibDir      = "$ProjectRoot\lib"
$JarName     = "mssql-jdbc-12.8.1.jre11.jar"
$JarPath     = "$LibDir\$JarName"

if (-not (Test-Path "$OutDir\com\voting\Main.class")) {
    Write-Host "`n[ERROR] Compiled classes not found. Run .\compile.ps1 first." -ForegroundColor Red
    exit 1
}
if (-not (Test-Path $JarPath)) {
    Write-Host "`n[ERROR] JDBC JAR not found. Run .\compile.ps1 first." -ForegroundColor Red
    exit 1
}

if (-not $env:DB_PASSWORD) {
    Write-Host "`n[ERROR] DB_PASSWORD is not set. In this window, run:" -ForegroundColor Red
    Write-Host "        `$env:DB_PASSWORD = 'your-database-password'`n" -ForegroundColor Yellow
    exit 1
}

Write-Host "`n  Starting VoteChain backend (SQL Server - Windows Auth)..." -ForegroundColor Cyan
Write-Host "  API : http://localhost:8080" -ForegroundColor Green
Write-Host "  UI  : http://localhost:5173  (run 'cd ui; npm run dev' in another terminal)`n" -ForegroundColor Green

# Extract the Windows Auth DLL from the JAR if not already present
$DllPath = "$LibDir\mssql-jdbc_auth.dll"
if (-not (Test-Path $DllPath)) {
    Write-Host "  Extracting Windows Auth DLL from JAR..." -ForegroundColor Cyan
    $TempDir = "$ProjectRoot\_jar_extract"
    New-Item -ItemType Directory -Force -Path $TempDir | Out-Null
    & jar -xf $JarPath -C $TempDir "auth/x64/mssql-jdbc_auth.dll" 2>$null
    $ExtractedDll = Get-ChildItem -Path $TempDir -Recurse -Filter "mssql-jdbc_auth.dll" | Select-Object -First 1
    if ($ExtractedDll) {
        Copy-Item $ExtractedDll.FullName $DllPath
        Write-Host "  DLL extracted." -ForegroundColor Green
    }
    Remove-Item $TempDir -Recurse -Force -ErrorAction SilentlyContinue
}

$BatchFile = "$ProjectRoot\_run_tmp.bat"
@"
@echo off
java -cp "$OutDir";"$JarPath" -Djava.library.path="$LibDir" com.voting.Main
"@ | Set-Content $BatchFile -Encoding ASCII

try {
    cmd /c $BatchFile
} finally {
    Remove-Item $BatchFile -Force -ErrorAction SilentlyContinue
}
