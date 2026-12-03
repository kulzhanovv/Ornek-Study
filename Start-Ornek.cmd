@echo off
setlocal
cd /d "%~dp0"
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>24||(a===24&&b>=15)?0:1)"
if errorlevel 1 (
 echo Please install Node.js 24.15 or newer.
 pause
 exit /b 1
)
set NEED_INSTALL=0
if not exist node_modules\next\dist\bin\next set NEED_INSTALL=1
if not exist node_modules\better-auth\package.json set NEED_INSTALL=1
if not exist node_modules\mathjs\package.json set NEED_INSTALL=1
if not exist node_modules\nodemailer\package.json set NEED_INSTALL=1
if not exist node_modules\pg\package.json set NEED_INSTALL=1
if not exist node_modules\@zxcvbn-ts\core\package.json set NEED_INSTALL=1
if %NEED_INSTALL%==1 (
 call npm.cmd install
 if errorlevel 1 (
  pause
  exit /b 1
 )
)
echo Open http://127.0.0.1:3000 after Ready appears.
echo Keep this window open. Press Ctrl+C to stop.
node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port 3000
pause

