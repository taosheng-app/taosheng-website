/**
 * 站点版本：同一套源码构建两个站。
 * - app（默认）：taosheng.app，托管在 Cloudflare Pages。
 * - cc：taosheng.cc，国内服务器。不出现 GitHub 入口和意见墙，只留魔搭下载；底部放备案号。
 * 构建 cc 版：SITE_VARIANT=cc npm run build（输出到 dist-cc/）。
 */
export const IS_CC = process.env.SITE_VARIANT === 'cc';
export const SITE = IS_CC ? 'https://taosheng.cc' : 'https://taosheng.app';
export const HOST = new URL(SITE).host;
export const ICP = '粤ICP备2026202207号-1';
export const ICP_LINK = 'https://beian.miit.gov.cn/';

/** cc 版：把指向 GitHub 的链接去掉，只留链接文字（用于更新日志、条款等 HTML 片段）。 */
export function stripGithubLinks(html: string): string {
  if (!IS_CC) return html;
  return html
    .replace(/<a\s[^>]*href="https:\/\/(?:github\.com|raw\.githubusercontent\.com)[^"]*"[^>]*>(.*?)<\/a>/gs, '$1')
    .replace(/\[([^\]]+)\]\(https:\/\/github\.com[^)]*\)/g, '$1');
}

/** cc 版隐私政策里“本网站”一节：域名、托管方和贡献者头像的说法换成 cc 的实际情况。原句改了要同步这里，对不上就停止构建。 */
const CC_LEGAL: [string, string][] = [
  ['taosheng.app 不使用 Cookie', 'taosheng.cc 不使用 Cookie'],
  ['；“关于”页的贡献者头像从 GitHub 加载。网站托管在 Cloudflare，访问会产生其常规的服务器日志。', '。网站托管在阿里云，访问会产生常规的服务器日志。'],
  ['taosheng.app uses no cookies', 'taosheng.cc uses no cookies'],
  ['; contributor avatars on the About page load from GitHub. The site is hosted on Cloudflare, which keeps standard server logs.', '. The site is hosted on Alibaba Cloud, which keeps standard server logs.'],
];

export function legalForSite(html: string): string {
  if (!IS_CC) return html;
  for (const [from, to] of CC_LEGAL) html = html.replace(from, to);
  if (/taosheng\.app (不使用|uses no)/.test(html)) throw new Error('[site] cc 版隐私政策“本网站”一节没替换上，原文改过了，请同步 src/data/site.ts 的 CC_LEGAL');
  return stripGithubLinks(html);
}
