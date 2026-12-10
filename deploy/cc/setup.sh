#!/bin/bash
# taosheng.cc 服务器安装/更新脚本（工作室北京服务器，Alibaba Cloud Linux 3），以 root 运行，可重复执行。
#   bash setup.sh <发布公钥文件>
# 把本目录的文件装到位：小服务、发布接收脚本、nginx、fail2ban、自动安全更新。
# 证书没签下来时 nginx 只开放 ACME 验证；签好后再跑一次本脚本即切到正式配置。
set -euo pipefail
cd "$(dirname "$0")"
PUBKEY_FILE=${1:?用法：bash setup.sh <发布公钥文件>}

dnf -y -q install nginx python3.11 fail2ban dnf-automatic certbot tar >/dev/null

# 账号：taosheng-cc 跑小服务；deploy 只用来收发布包
id taosheng-cc >/dev/null 2>&1 || useradd --system --home-dir /var/lib/taosheng-cc --shell /sbin/nologin taosheng-cc
id deploy >/dev/null 2>&1 || useradd --create-home --shell /bin/bash deploy
passwd -l deploy >/dev/null

install -d -o deploy -g deploy -m 755 /srv/taosheng-cc /srv/taosheng-cc/releases
install -d -m 755 /var/www/acme /opt/taosheng-cc
install -m 644 ccsvc.py /opt/taosheng-cc/ccsvc.py
install -m 755 receive.sh /usr/local/bin/taosheng-cc-receive

# 发布公钥：只能触发接收脚本
install -d -o deploy -g deploy -m 700 /home/deploy/.ssh
printf 'restrict,command="/usr/local/bin/taosheng-cc-receive" %s\n' "$(tr -d '\n' < "$PUBKEY_FILE")" > /home/deploy/.ssh/authorized_keys
chown deploy:deploy /home/deploy/.ssh/authorized_keys
chmod 600 /home/deploy/.ssh/authorized_keys

# 小服务
if [ ! -f /etc/taosheng-cc.env ]; then
  printf 'CC_STATS_TOKEN=\n' > /etc/taosheng-cc.env
fi
chmod 600 /etc/taosheng-cc.env
install -m 644 taosheng-cc.service /etc/systemd/system/taosheng-cc.service
systemctl daemon-reload
systemctl enable -q taosheng-cc
systemctl restart taosheng-cc

# nginx：去掉自带的默认站点，换成我们的配置
if grep -qE '^    server \{' /etc/nginx/nginx.conf; then
  cp -n /etc/nginx/nginx.conf /etc/nginx/nginx.conf.orig
  python3 - <<'PY'
import re
p = '/etc/nginx/nginx.conf'
s = open(p).read()
i = s.index('\n    server {')
depth, j = 0, i + 1
while True:
    c = s[j]
    if c == '{': depth += 1
    elif c == '}':
        depth -= 1
        if depth == 0: break
    j += 1
block = s[i + 1:j + 1]
s = s[:i + 1] + '\n'.join('#' + l for l in block.split('\n')) + s[j + 1:]
open(p, 'w').write(s)
PY
fi
install -m 644 nginx-common.conf /etc/nginx/conf.d/00-taosheng-common.conf
if [ -f /etc/letsencrypt/live/taosheng.cc/fullchain.pem ]; then
  install -m 644 nginx-site.conf /etc/nginx/conf.d/taosheng-cc.conf
  echo "nginx：正式配置（HTTPS）"
else
  install -m 644 nginx-acme.conf /etc/nginx/conf.d/taosheng-cc.conf
  echo "nginx：证书未签，只开放 ACME 验证"
fi
nginx -t -q
systemctl enable -q nginx
systemctl reload nginx 2>/dev/null || systemctl restart nginx

# 证书续期后重载 nginx
install -d /etc/letsencrypt/renewal-hooks/deploy
printf '#!/bin/sh\nsystemctl reload nginx\n' > /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
chmod 755 /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
systemctl enable -q --now certbot-renew.timer 2>/dev/null || true

# fail2ban：SSH 试错 3 次封 1 小时（防火墙没开 firewalld，用 nftables 封）
cat > /etc/fail2ban/jail.d/10-sshd.local <<'EOF'
[DEFAULT]
banaction = nftables-multiport
banaction_allports = nftables-allports

[sshd]
enabled = true
maxretry = 3
findtime = 10m
bantime = 1h
EOF
systemctl enable -q fail2ban
systemctl restart fail2ban

# 自动安装安全更新
sed -i 's/^upgrade_type = .*/upgrade_type = security/; s/^apply_updates = .*/apply_updates = yes/' /etc/dnf/automatic.conf
systemctl enable -q --now dnf-automatic.timer

echo "完成"
