#!/bin/bash

# 临时清除代理设置以允许本地开发服务器正常运行
unset http_proxy
unset https_proxy
unset all_proxy
export NO_PROXY="localhost,127.0.0.1"

echo "清除代理设置，启动开发服务器..."
npm run dev