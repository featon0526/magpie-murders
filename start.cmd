@echo off
cd /d "%~dp0"
echo 喜鹊谋杀案 · 纸艺立体书
echo 正在启动本地服务器，浏览器会自动打开；关闭这个窗口即停止。
python serve.py 4193
pause
