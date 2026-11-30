@echo off
chcp 65001 >nul
title 中国诗词日历 · 本地服务（关闭本窗口即停止）
cd /d "%~dp0"

set "PORT=8770"
set "URL=http://127.0.0.1:%PORT%/"
set "PY=C:\Program Files\python\python.exe"
if not exist "%PY%" set "PY=python"

rem 已有同端口服务在跑，就别再起第二个，直接开页面
netstat -ano | findstr /r /c:":%PORT% " | findstr LISTENING >nul
if not errorlevel 1 (
  echo 端口 %PORT% 上已有服务在运行，直接打开 %URL%
  start "" "%URL%"
  timeout /t 2 >nul
  exit /b 0
)

echo.
echo ============================================================
echo   中国诗词日历 · 本地服务
echo   地址：%URL%
echo   单文件页面，本来双击 HTML 就能看；这里只是给需要
echo   服务地址（手机同网段、其他设备访问）的场合用。
echo   停止：关闭本窗口。
echo ============================================================
echo.

start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for($i=0;$i -lt 40;$i++){ try{ $r=Invoke-WebRequest '%URL%' -TimeoutSec 2 -UseBasicParsing; if($r.StatusCode -eq 200){ Start-Process '%URL%'; break } }catch{}; Start-Sleep -Milliseconds 500 }"

rem 注意：不要换成 pythonw.exe——它没有 stderr，http.server 记录日志时会报错，请求直接断掉
rem 想让手机访问，把下面一行改成 --bind 0.0.0.0 并放行防火墙
"%PY%" -m http.server %PORT% --bind 127.0.0.1 --directory "%~dp0"

echo.
echo 服务已退出。
pause
exit /b 0
