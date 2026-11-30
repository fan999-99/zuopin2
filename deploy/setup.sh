#!/usr/bin/env bash
# 在一台新的 Ubuntu 22.04 上准备 fanwc.work。可以重复运行。
# 用法：sudo bash deploy/setup.sh
set -euo pipefail

DOMAIN_APEX=fanwc.work
APP_USER=fanwc
APP_DIR=/opt/fanwc
DATA_DIR=/var/lib/fanwc
REPO_URL="${REPO_URL:-https://github.com/fan999-99/zuopin2.git}"

if [[ "${EUID}" -ne 0 ]]; then
  echo "请用 root 运行：sudo bash deploy/setup.sh"
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y ca-certificates curl gnupg git nginx certbot python3-certbot-nginx build-essential python3 rsync

need_node=0
if ! command -v node >/dev/null 2>&1; then
  need_node=1
else
  major="$(node -p 'Number(process.versions.node.split(".")[0])')"
  if [[ "${major}" -lt 22 ]]; then need_node=1; fi
fi
if [[ "${need_node}" -eq 1 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi

if ! id -u "${APP_USER}" >/dev/null 2>&1; then
  useradd --system --create-home --shell /bin/bash "${APP_USER}"
fi

mkdir -p "${APP_DIR}" "${DATA_DIR}/uploads"
chmod 755 "${DATA_DIR}" "${DATA_DIR}/uploads"

if [[ ! -f "${APP_DIR}/server/index.js" ]]; then
  if [[ -z "$(ls -A "${APP_DIR}" 2>/dev/null || true)" ]]; then
    git clone "${REPO_URL}" "${APP_DIR}"
  else
    echo "${APP_DIR} 不是空的，也没有这份网站代码。请先把项目放到 ${APP_DIR} 再运行。"
    exit 1
  fi
fi

chown -R "${APP_USER}:${APP_USER}" "${APP_DIR}" "${DATA_DIR}"

if [[ ! -f "${APP_DIR}/.env" ]]; then
  cp "${APP_DIR}/.env.example" "${APP_DIR}/.env"
  pass="$(openssl rand -hex 18)"
  secret="$(openssl rand -hex 32)"
  sed -i "s/^ADMIN_PASSWORD=.*/ADMIN_PASSWORD=${pass}/" "${APP_DIR}/.env"
  sed -i "s/^SESSION_SECRET=.*/SESSION_SECRET=${secret}/" "${APP_DIR}/.env"
  sed -i "s|^DATA_DIR=.*|DATA_DIR=${DATA_DIR}|" "${APP_DIR}/.env"
  sed -i "s/^NODE_ENV=.*/NODE_ENV=production/" "${APP_DIR}/.env"
  sed -i "s/^HOST=.*/HOST=127.0.0.1/" "${APP_DIR}/.env"
  install -m 600 /dev/null /root/fanwc-admin-password.txt
  printf '%s\n' "${pass}" > /root/fanwc-admin-password.txt
  echo "已生成 ${APP_DIR}/.env"
  echo "后台密码写在 /root/fanwc-admin-password.txt ，记下来之后可以删掉这个文件。"
else
  echo "已有 ${APP_DIR}/.env ，没有改密码。"
fi
chown "${APP_USER}:${APP_USER}" "${APP_DIR}/.env"
chmod 600 "${APP_DIR}/.env"

if sudo -u "${APP_USER}" git config --global --get-all safe.directory 2>/dev/null | grep -qx "${APP_DIR}"; then
  true
else
  sudo -u "${APP_USER}" git config --global --add safe.directory "${APP_DIR}"
fi

sudo -u "${APP_USER}" npm ci --omit=dev --prefix "${APP_DIR}"

node_bin="$(command -v node)"
sed "s#__NODE__#${node_bin}#" "${APP_DIR}/deploy/systemd/fanwc.service" > /etc/systemd/system/fanwc.service
systemctl daemon-reload
systemctl enable fanwc
systemctl restart fanwc

if [[ ! -f /etc/nginx/sites-available/fanwc.conf ]]; then
  cp "${APP_DIR}/deploy/nginx/fanwc.conf" /etc/nginx/sites-available/fanwc.conf
else
  echo "已有 Nginx 配置，没有覆盖（避免把 certbot 写进去的证书配置清掉）。"
fi
ln -sfn /etc/nginx/sites-available/fanwc.conf /etc/nginx/sites-enabled/fanwc.conf
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

if [[ -f "${DATA_DIR}/portfolio.sqlite" ]]; then
  chown "${APP_USER}:${APP_USER}" "${DATA_DIR}/portfolio.sqlite"
  chmod 600 "${DATA_DIR}/portfolio.sqlite"
fi
chmod 755 "${DATA_DIR}" "${DATA_DIR}/uploads"

echo
echo "网站进程已启动。本机可先打开 http://127.0.0.1"
echo "域名解析到这台机器之后，签发 HTTPS："
echo "  certbot --nginx -d ${DOMAIN_APEX} -d www.${DOMAIN_APEX} --redirect"
echo "后台：https://${DOMAIN_APEX}/admin"
