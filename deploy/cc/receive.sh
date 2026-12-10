#!/bin/bash
# 发布账号 deploy 的 SSH 强制命令：从标准输入收一个 tar.gz（dist-cc 的内容），
# 解到新目录，检查首页和备案号，再一次性切换 current 链接，只留最近 5 个版本。
# 这个账号的密钥只能触发这一个脚本，不能登录、不能执行别的命令。
set -euo pipefail
ROOT=/srv/taosheng-cc
ICP='粤ICP备2026202207号-1'
id=$(date +%Y%m%d-%H%M%S)-$$
tmp="$ROOT/releases/.tmp-$id"
mkdir -p "$tmp"
trap 'rm -rf "$tmp"' EXIT
head -c 64000000 | tar -xzf - -C "$tmp" --no-same-owner --no-same-permissions
find "$tmp" -type l -delete
if [ ! -f "$tmp/index.html" ] || ! grep -q "$ICP" "$tmp/index.html" || [ ! -f "$tmp/build.json" ]; then
  echo "拒收：缺首页、备案号或 build.json" >&2
  exit 1
fi
chmod -R u=rwX,go=rX "$tmp"
mv "$tmp" "$ROOT/releases/$id"
trap - EXIT
ln -sfn "releases/$id" "$ROOT/current.new"
mv -T "$ROOT/current.new" "$ROOT/current"
ls -1d "$ROOT"/releases/2* | sort | head -n -5 | xargs -r rm -rf
echo "已发布 $id：$(cat "$ROOT/current/build.json")"
