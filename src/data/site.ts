/**
 * 站点版本：同一套源码构建两个站。
 * - app（默认）：taosheng.app，托管在 Cloudflare Pages。
 * - cc：taosheng.cc，国内服务器。不出现 GitHub 入口和意见墙，只留魔搭下载；备案通过后底部放备案号。
 * 构建 cc 版：SITE_VARIANT=cc npm run build（输出到 dist-cc/）。
 */
export const IS_CC = process.env.SITE_VARIANT === 'cc';
export const SITE = IS_CC ? 'https://taosheng.cc' : 'https://taosheng.app';
export const HOST = new URL(SITE).host;
/** 备案号。重新备案期间留空，页脚不显示；通过后填新号即可，构建检查会要求每页都有。 */
export const ICP = '';
export const ICP_LINK = 'https://beian.miit.gov.cn/';
/** cc 版的联系邮箱（taosheng.app 仍用 GitHub Issue） */
export const CONTACT_EMAIL = 'openrecode@agent.qq.com';
const MAIL = `<a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>`;

/** cc 版：把指向 GitHub 的链接去掉，只留链接文字（用于更新日志、条款等 HTML 片段）。 */
export function stripGithubLinks(html: string): string {
  if (!IS_CC) return html;
  return html
    .replace(/<a\s[^>]*href="https:\/\/(?:github\.com|raw\.githubusercontent\.com)[^"]*"[^>]*>(.*?)<\/a>/gs, '$1')
    .replace(/\[([^\]]+)\]\(https:\/\/github\.com[^)]*\)/g, '$1');
}

/**
 * cc 版隐私政策与条款：“本网站”一节换成 cc 的域名和托管方；联系方式从 GitHub Issue 换成邮箱。
 * 先去掉 GitHub 链接再按文字替换。原句改了要同步这里，对不上就停止构建。
 */
const CC_LEGAL: [string, string][] = [
  ['We count landing visits, Android redirects and blocked download clicks, and iOS guide and invite clicks by day, channel and campaign. These counters store no personal or device identifiers, IP addresses, raw referrers or full query strings. ', 'We count Android download redirects by day. '],
  ['本站按日汇总来源渠道、活动编号、落地访问、安卓下载跳转及受限提示、iOS 安装指引和邀请链接点击。统计表不保存个人或设备标识、IP、原始来源网址或完整查询参数。', '本站按日汇总安卓下载跳转次数。'],
  ['taosheng.app 不使用 Cookie', 'taosheng.cc 不使用 Cookie'],
  ['；“关于”页的贡献者头像从 GitHub 加载。网站托管在 Cloudflare，除常规服务器日志外，页面还会加载 Cloudflare 的访问和性能统计脚本。', '。网站托管在阿里云，访问会产生常规的服务器日志。'],
  ['taosheng.app uses no cookies', 'taosheng.cc uses no cookies'],
  ['; contributor avatars on the About page load from GitHub. Cloudflare hosts the site, keeps standard server logs and loads a script for site traffic and performance analytics.', '. The site is hosted on Alibaba Cloud, which keeps standard server logs.'],
  ['隐私问题欢迎通过 GitHub Issue 公开讨论。', `隐私问题欢迎发邮件到 ${MAIL}。`],
  ['有疑问欢迎通过 GitHub Issue 提出。', `有疑问欢迎发邮件到 ${MAIL}。`],
  ['Privacy questions are welcome as a GitHub issue.', `Privacy questions are welcome at ${MAIL}.`],
  ['Questions are welcome as a GitHub issue.', `Questions are welcome at ${MAIL}.`],
];

export function legalForSite(html: string): string {
  if (!IS_CC) return html;
  html = stripGithubLinks(html);
  for (const [from, to] of CC_LEGAL) html = html.replace(from, to);
  if (/taosheng\.app (不使用|uses no)|GitHub Issue|GitHub issue/.test(html)) throw new Error('[site] cc 版隐私政策或条款没替换上，原文改过了，请同步 src/data/site.ts 的 CC_LEGAL');
  return html;
}
