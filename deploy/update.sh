#!/usr/bin/env bash
# 拉最新代码、安装依赖、重启网站。在服务器上执行：sudo bash /opt/fanwc/deploy/update.sh
set -euo pipefail

APP_DIR=/opt/fanwc
APP_USER=fanwc

if [[ "${EUID}" -ne 0 ]]; then
  echo "请用 root 运行：sudo bash /opt/fanwc/deploy/update.sh"
  exit 1
fi
if [[ ! -d "${APP_DIR}/.git" ]]; then
  echo "找不到 ${APP_DIR} 的 git 仓库。"
  exit 1
fi

sudo -u "${APP_USER}" git -C "${APP_DIR}" pull --ff-only
sudo -u "${APP_USER}" npm ci --omit=dev --prefix "${APP_DIR}"
systemctl restart fanwc
systemctl --no-pager --lines=20 status fanwc
echo "已更新并重启。"
