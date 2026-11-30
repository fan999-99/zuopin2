#!/usr/bin/env bash
# 备份数据库和上传的图片。网站不用停。
# 用法：sudo bash /opt/fanwc/deploy/backup.sh
# 可选：sudo bash /opt/fanwc/deploy/backup.sh /root/fanwc-backups/手动
set -euo pipefail

APP_DIR=/opt/fanwc
if [[ "${EUID}" -ne 0 ]]; then
  echo "请用 root 运行：sudo bash /opt/fanwc/deploy/backup.sh"
  exit 1
fi
if [[ ! -f "${APP_DIR}/.env" ]]; then
  echo "找不到 ${APP_DIR}/.env"
  exit 1
fi

DATA_DIR="$(grep '^DATA_DIR=' "${APP_DIR}/.env" | head -1 | cut -d= -f2- | tr -d '"' | tr -d "'")"
DATA_DIR="${DATA_DIR:-/var/lib/fanwc}"
STAMP="$(date +%F-%H%M)"
DEST="${1:-/root/fanwc-backups/${STAMP}}"
mkdir -p "${DEST}/uploads"

cd "${APP_DIR}"
node -e '
const Database = require("better-sqlite3");
const db = new Database(process.argv[1], { readonly: true, fileMustExist: true });
db.backup(process.argv[2]).then(() => db.close());
' "${DATA_DIR}/portfolio.sqlite" "${DEST}/portfolio.sqlite"

if [[ -d "${DATA_DIR}/uploads" ]]; then
  rsync -a "${DATA_DIR}/uploads/" "${DEST}/uploads/"
fi

echo "备份完成：${DEST}"
echo "里面有 portfolio.sqlite（作品文字）和 uploads/（后来上传的图片）。"
echo "恢复时先停网站：systemctl stop fanwc"
echo "再把这两个放回 ${DATA_DIR} ，然后 systemctl start fanwc"
