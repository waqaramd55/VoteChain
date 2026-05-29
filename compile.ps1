# ============================================================
#  VoteChain — Compile Script (PowerShell) — SQL Server edition
#  Run this from the project root:  .\compile.ps1
# ============================================================

$ProjectRoot = $PSScriptRoot
$SrcDir      = "$ProjectRoot\src"
$OutDir      = "$ProjectRoot\out"
$LibDir      = "$ProjectRoot\lib"
$JarName     = "mssql-jdbc-12.8.1.jre11.jar"
$JarPath     = "$LibDir\$JarName"
$JarUrl      = "https://repo1.maven.org/maven2/com/microsoft/sqlserver/mssql-jdbc/12.8.1.jre11/mssql-jdbc-12.8.1.jre11.jar"

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
New-Item -ItemType Directory -Force -Path $LibDir | Out-Null

# ── 1. Download SQL Server JDBC driver if not present ─────────────────────
if (-not (Test-Path $JarPath)) {
    Write-Host "`n[1/3] Downloading Microsoft SQL Server JDBC driver..." -ForegroundColor Cyan
    try {
        Invoke-WebRequest -Uri $JarUrl -OutFile $JarPath -UseBasicParsing
        Write-Host "      Downloaded: $JarName" -ForegroundColor Green
    } catch {
        Write-Host "      FAILED to download JAR. Check your internet connection." -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "`n[1/3] SQL Server JDBC driver already present." -ForegroundColor Green
}

# ── 2. Collect source files ────────────────────────────────────────────────
Write-Host "`n[2/3] Collecting source files..." -ForegroundColor Cyan
$JavaFiles = Get-ChildItem -Path $SrcDir -Recurse -Filter "*.java" |
             Select-Object -ExpandProperty FullName
Write-Host "      Found $($JavaFiles.Count) .java files."

# ── 3. Compile via a temp batch file (avoids PowerShell ; classpath issue) ─
Write-Host "`n[3/3] Compiling..." -ForegroundColor Cyan

$BatchFile = "$ProjectRoot\__compile_tmp.bat"
$FileArgs  = ($JavaFiles | ForEach-Object { "`"$_`"" }) -join " "
$CpArg     = "`"$OutDir`";`"$JarPath`""

@"
@echo off
javac -cp $CpArg -d "$OutDir" $FileArgs
exit /b %ERRORLEVEL%
"@ | Set-Content $BatchFile -Encoding ASCII

cmd /c $BatchFile
$ExitCode = $LASTEXITCODE
Remove-Item $BatchFile -Force -ErrorAction SilentlyContinue

if ($ExitCode -eq 0) {
    Write-Host "`n  BUILD SUCCESSFUL" -ForegroundColor Green
    Write-Host "  Run the server with:  .\run.ps1`n" -ForegroundColor Cyan
} else {
    Write-Host "`n  BUILD FAILED (exit code $ExitCode)" -ForegroundColor Red
    exit 1
}
