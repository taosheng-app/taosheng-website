# taosheng.cc（国内站）

> **2026-12-15 起停用**：域名重新备案，网站和旧接口转发 api.taosheng.cc 都已关闭，自动发布已暂停，页脚备案号已去掉。
>
> 备案通过后恢复：
> 1. 在 `src/data/site.ts` 的 `ICP` 填新备案号。
> 2. 把本目录传到服务器重跑 `setup.sh`（更新收包脚本）。
> 3. 服务器上把 `/etc/nginx/conf.d/taosheng-cc.conf.off` 改回 `.conf`，`nginx -t` 通过后重载；`systemctl enable --now taosheng-cc`。
> 4. 检查证书有效期（原证书 2027-03-10 到期），过期就重新申请。
> 5. 仓库变量 `CC_SITE_ENABLED` 设为 `true`，手动触发一次部署工作流。

同一套源码构建的国内版，部署在工作室北京服务器（SSH 别名 `studio-bj`）。和 taosheng.app 的区别见 `src/data/site.ts`：
不出现 GitHub 入口和意见墙，只留魔搭下载，备案通过后底部放备案号。

## 构建

    npm run build:cc     # 输出 dist-cc/，并用 scripts/check-cc.mjs 检查（不能有 GitHub、意见墙、taosheng.app 链接，填了备案号时每页都要有）

## 自动发布

`.github/workflows/deploy.yml` 的 `deploy-cc`：和 taosheng.app 同样的触发（推 main、每小时发现 App 新版、每天兜底），
两边分开发布、互不影响；每小时检查分别比对两个站的 `/build.json`，哪边落后补哪边。

发布方式：`tar.gz` 经 SSH 推给服务器的 `deploy` 账号。这个账号的密钥被限定为强制命令 `receive.sh`：
收包、检查首页、切换 `/srv/taosheng-cc/current` 链接、保留最近 5 个版本；不能登录或执行别的命令。
仓库密钥：`CC_DEPLOY_KEY`（私钥，本机另存 `~/.ssh/taosheng-cc-deploy`）、`CC_DEPLOY_HOST`、`CC_KNOWN_HOSTS`。

## 服务器上的东西

| 位置 | 作用 |
| --- | --- |
| `/srv/taosheng-cc/current` | 当前网站（指向 `releases/` 里的某个版本） |
| `/opt/taosheng-cc/ccsvc.py` + `taosheng-cc.service` | 小服务：`/api/download-apk`（跳魔搭并计数）、`/api/release`，每小时把下载计数汇总到 taosheng.app |
| `/etc/taosheng-cc.env` | `CC_STATS_TOKEN`，和 Cloudflare Pages 的同名密钥一致 |
| `/var/lib/taosheng-cc/stats.db` | 本机下载计数（累计数，汇总接口按增量入库，重复报不重复计） |
| `/etc/nginx/conf.d/taosheng-cc.conf` | 证书签好前是 `nginx-acme.conf`（只开放 ACME 验证），之后是 `nginx-site.conf` |

改了本目录的文件后，在服务器上重跑：把本目录传到服务器，`bash setup.sh <发布公钥文件>`（可重复执行）。

安全：只认 taosheng.cc / www.taosheng.cc，IP 直连和其他域名一律断开；接口按 IP 限流；SSH 只用密钥、fail2ban；自动装安全更新。

## 证书

certbot webroot（`/var/www/acme`），`certbot-renew.timer` 自动续期，续期后重载 nginx。不需要在服务器上放解析密钥。
