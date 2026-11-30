@echo off
chcp 65001 >nul
title 中国诗词日历
cd /d "%~dp0"

if not exist "中国诗词日历.html" (
  echo 找不到 中国诗词日历.html
  pause
  exit /b 1
)

start "" "中国诗词日历.html"
exit /b 0
