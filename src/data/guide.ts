/**
 * 新手指南。菜单名称与路径按 App 源码（ui/settings、ui/night、ui/today）和 README「快速开始」核对过。
 * 正文是受信任的静态 HTML（只由本仓库维护），在页面里用 set:html 输出。
 */
export interface Chapter { id: string; title: string; summary: string; html: string }

export const guide: Record<'zh' | 'en', { title: string; desc: string; lead: string; toc: string; help: string; helpBody: string; helpBodyCc: string; chapters: Chapter[] }> = {
  zh: {
    title: '新手指南 · 涛声 TaoSheng',
    desc: '涛声使用手册：安装与开箱、转写和大模型怎么选、官方服务、后台保活、声纹认人、专题录音、整理技能、待办提醒、寻物、位置足迹、夜间睡眠、通话录音、推送备份与智能体。',
    lead: '一份手册讲清楚每个功能怎么配。不知道从哪开始，就按顺序看前三章。',
    toc: '目录',
    help: '还是没弄明白？',
    helpBody: '在 设置 → 通用 → 高级诊断 导出问题记录，到 GitHub 提一个 Issue，写上手机型号和系统版本。',
    helpBodyCc: '在 设置 → 通用 → 高级诊断 导出问题记录，发邮件给我们，写上手机型号和系统版本。',
    chapters: [
      {
        id: 'start', title: '安装与开箱', summary: '下载、安装，跟着向导 3 分钟走完。',
        html: `
<h3>安装</h3>
<ol>
<li>在官网点「下载安卓版」，安装包从魔搭国内镜像下载，约 105 MB。</li>
<li>手机上直接打开下载好的 APK。提示“未知来源”时，按提示允许这一次安装即可。</li>
<li>需要 Android 10 及以上、64 位（arm64）手机，近几年的手机基本都满足。</li>
</ol>
<blockquote>只认官方签名的安装包。签名证书指纹和 SHA-256 校验值见 <a href="/download#verify">安装与校验</a>，别处下载的改装版可能被动过手脚。</blockquote>
<h3>开箱向导（约 3 分钟）</h3>
<ol>
<li><strong>打开必要权限</strong>。系统询问前会说明麦克风、通知和电池白名单的用途。安卓正式版内置本机转写模型，首次准备无需下载。默认使用本机转写，录音留在手机上。</li>
<li><strong>配置整理模型</strong>：默认用<a href="#official">官方整理服务</a>，不用注册别的平台，按实际用量扣点。想用自己的密钥，点「我有自己的大模型密钥」→「去 DeepSeek 获取密钥」，在网页里创建密钥并复制，回到涛声会自动识别剪贴板并测试。也可以先选“以后再说”。</li>
<li><strong>说句话试试</strong>：模型装好后说一句话，当场就能看到转写和整理出的事件、待办。</li>
<li><strong>其他设置（可选）</strong>：向导最后会问要不要现在设置后台保活、云端备份、推送、足迹。建议先把<a href="#background">后台保活</a>设好。</li>
</ol>
<p>不用另外设置，涛声每晚会自动备份到手机的 Download（下载）/TaoSheng 文件夹。换手机的老用户：在向导第一页点「换手机了？从备份恢复」；同一台手机重装的，看<a href="#sync">找回以前的备份</a>。</p>
<h3>四个页面各管什么</h3>
<table>
<tr><th>今天</th><td>收音状态、今日节奏、待确认的事、按时间排好的事件；时间线标题可以切到“原话”，转写完就能看，不用等整理；放大镜可以搜原话和事件。</td></tr>
<tr><th>问问</th><td>打字提问，“这周我答应了哪些事？”，答案带原话出处；睡眠、足迹、屏幕使用、通话也能问。</td></tr>
<tr><th>记忆</th><td>按天的回顾、关键信息、重点 ★、灵感和技能卡片。</td></tr>
<tr><th>待办</th><td>待确认 / 进行中 / 已完成；左滑标重点，右滑删除。</td></tr>
</table>
<p>设置页最上方是 <span class="path">官方服务</span>，显示剩余点数。下面分四组：<span class="path">记录</span>（录音管理、外放声音、外接设备、语音转写、人物声纹）、<span class="path">整理</span>（整理模型、整理技能、推送通道）、<span class="path">线索</span>（环境声音、屏幕时间、位置足迹、夜间睡眠）、<span class="path">通用</span>（备份恢复、版本更新、高级诊断、关于涛声）。设置页顶部可以直接搜，比如搜“耗电”“不录”。</p>`,
      },
      {
        id: 'models', title: '转写和大模型怎么选', summary: '本地还是云端？哪家模型？一张表说清。',
        html: `
<p>涛声分两步干活：先把声音<strong>转写</strong>成文字，再交给<strong>大模型整理</strong>成事件、待办和记忆。两步可以分开选。</p>
<h3>转写：设置 → 记录 → 语音转写</h3>
<table>
<tr><th>方式</th><td>适合谁</td></tr>
<tr><th>本机识别（默认）</th><td>SenseVoice 在手机上离线识别，支持区分说话人。六款骁龙可自动匹配 NPU 加速模型，部分麒麟设备可在自检后试用 HiAI。无法加速时自动改用 CPU。转写长录音时，手机会根据电量、温度和可用内存调整并行任务数。</td></tr>
<tr><th>官方云端转写</th><td>想更准、又不想自己申请密钥。按录音时长扣点，默认关闭；第一次开启会说明扣点更多、音频会经官方服务器转给模型（不保存）。可以设每天最多扣多少点，到了上限当天剩下的录音改用本机转写。</td></tr>
<tr><th>豆包语音</th><td>想要更快更准。填豆包语音 API Key；有火山方舟 Agent Plan 套餐的，也可以填套餐的专属 Key。</td></tr>
<tr><th>阿里百炼千问</th><td>多人对话多，需要服务端直接区分说话人。</td></tr>
<tr><th>自定义接口</th><td>有自己的转写服务。支持 OpenAI 兼容接口，可逐句返回时间和说话人。</td></tr>
</table>
<h3>外放声音：设置 → 记录 → 外放声音</h3>
<p>手机自己放音乐、视频时怎么处理，分四档：不录音 / 不转写 / 不整理 / 照常记录，页面上的对比表写明每档做到哪一步。默认照常记录：你说的话不会漏掉，节目内容归为灰色的“媒体”，不进待办。也可以给任意 App 单独设，比如刷视频多的 App 设成不录音，省电也省转写。戴耳机或连蓝牙播放不受影响。</p>
<h3>大模型：设置 → 整理 → 整理模型</h3>
<ul>
<li>不想申请密钥：选 <a href="#official">官方整理服务</a>，按实际用量扣点。也可以只在自己的密钥出问题时用点数兜底（需要你勾选同意，默认不开）。</li>
<li>用自己的密钥：开箱向导里点一下就能拿到 DeepSeek 密钥。</li>
<li>内置豆包、通义、Kimi、智谱等十多家服务商，一键切换，可查余额、低额提醒。</li>
<li>任意 OpenAI 兼容接口都能填，支持自定义请求头（内置 OpenCode Go），也支持局域网自建模型。</li>
<li>配置多个模型时，主模型断网、宕机或欠费，会自动切到备用模型。</li>
<li>「整理前先思考」默认打开：待办少而准，不会把想法、闲聊或别人的事提成一堆待办。用自己密钥时费用约为不开时的 2～3 倍，整理也会慢一些，想关可以在 <span class="path">设置 → 整理 → 整理模型</span> 里关掉。</li>
<li>思考模型、慢模型也能用：边生成边接收，太久没动静会自动把一批切小。</li>
<li>用自己的密钥时可以「测试连接」，最近的失败会写明原因和处理办法；整理模型页的「整理体检」显示每个模型最近漏行、没标题、格式失败的次数。</li>
</ul>
<blockquote>想全程不出自己的设备：转写选本地，整理填局域网自建模型的地址。</blockquote>
<h3>整理错了怎么改</h3>
<ul>
<li>待办、约定、关键信息、灵感、决定等记下的每一条都能点开编辑，待办还能改“和谁”。</li>
<li>人名认错了：点人名改，可以选“当天所有事件”一起改，或“只改这一件事”。</li>
<li>改过原话后，事件上会一直显示“原话已改 · 重新整理”，点一下按新原话重新整理；不需要可以关掉标记。</li>
<li>你改过的内容，以后重新整理也不会被覆盖。</li>
<li>灵感、关键信息、决定、知识等每一类都能删：点开一条点「删除」，长按多选一次删好几条，或像待办一样右滑两次。只删这一条，那件事和原话都还在。</li>
</ul>`,
      },
      {
        id: 'official', title: '官方服务', summary: '不用申请密钥，按用量扣点。',
        html: `
<p>不想自己去各家平台申请密钥，也能用整理、问问和云端转写：涛声提供官方服务，按实际用量扣“点”，用多少扣多少。用自己密钥的不受影响，不打开就不会走官方服务、不会扣点。</p>
<h3>在哪：设置 → 官方服务</h3>
<p>剩余点数和用量明细都在这里看。</p>
<h3>怎么用</h3>
<ul>
<li>整理、问问：在 <span class="path">设置 → 整理 → 整理模型</span> 选“官方整理服务”。</li>
<li>转写：默认仍是本机识别、不扣点；想更准可在 <span class="path">设置 → 记录 → 语音转写</span> 打开官方云端转写。</li>
<li>只想兜底：用自己的密钥，勾选同意后，密钥出问题时才用官方服务顶上。</li>
</ul>
<p>官方服务器只转发、不保存录音和文字，也不用于训练模型。`,
      },
      {
        id: 'background', title: '让它一直在后台', summary: '各品牌手机的保活设置，最影响体验的一步。',
        html: `
<p>涛声需要在后台一直收音。安卓各家厂商对后台限制不同，<strong>这一步没设好，最常见的现象就是“过一阵就不录了”</strong>。</p>
<p>App 里有逐项引导：<span class="path">设置 → 记录 → 录音管理</span>，里面列出了你这台手机需要打开的每一项。</p>
<table>
<tr><th>小米 / 红米 / 澎湃 OS</th><td>打开<strong>自启动</strong>，电池策略设为<strong>无限制</strong>。</td></tr>
<tr><th>华为 / 荣耀 / 鸿蒙</th><td>在「应用启动管理」里把涛声改成<strong>手动管理</strong>，三项全部打开。</td></tr>
<tr><th>卓易通里使用</th><td>要对<strong>卓易通本身</strong>做上面的设置，而不是对涛声。</td></tr>
<tr><th>其他品牌</th><td>找“自启动”“后台运行”“电池优化”，把涛声设为允许 / 不优化。</td></tr>
</table>
<h3>常见问题</h3>
<ul>
<li><strong>录音时喊“小爱同学”没反应？</strong>不少手机在有 App 录音时会暂停唤醒词监听，这是硬件限制。录音期间请改用长按电源键唤醒语音助手。</li>
<li><strong>耗电多少？</strong>只在有人说话时录，实测约 0.5%/小时。设置里搜“耗电”可以看到相关选项。</li>
<li><strong>麦克风被别的 App 占用？</strong>今天页顶部会提示是谁占用了麦克风。</li>
</ul>`,
      },
      {
        id: 'voiceprint', title: '声纹认人', summary: '让它分清哪句是你说的，哪句是家人同事。',
        html: `
<ol>
<li>打开 <span class="path">设置 → 记录 → 人物声纹 → 我</span>，照着屏幕朗读三段短文。读完后，涛声就能认出哪句是你说的。</li>
<li>认识别人：在今天页的原话上<strong>长按</strong>，选「这是谁」，指定一次就会记住这个人的声音。</li>
<li>每个人的样本都能回放、删除；样本声音可以一键清除。</li>
</ol>
<p>声纹提取和比对都在手机上完成（CAM++ 模型），不会上传。</p>`,
      },
      {
        id: 'topic', title: '专题录音与打点', summary: '开会、培训、通话，一键出纪要。',
        html: `
<ol>
<li>今天页顶部的橙色主卡上点 <strong>◉ 专题</strong>，选类型：会议、培训、通话·访谈、口播稿。</li>
<li>录音期间边开边整理，每 10 分钟一块；结束后很快出纪要，认不出参会人也能出。</li>
<li>纪要里，摘要和结论概括整场；要点按半小时分段，每段 3～5 条并附一句概括，点段标题展开或收起。行动项只收有人答应或被指派的事，决定只收明确定下的事。</li>
<li>听到重点时轻点首页星星，长按查看今日标记、添加备注或回听对应原话。需要把整件事列为重点时，在时间线上左滑该事件。</li>
<li>主卡上可以暂停 / 继续，也可以预约开始时间；忘了开，可以事后补选一段时间。</li>
</ol>
<p>选“培训”时不区分说话人，适合听课。桌面小组件“涛声快捷”可以一键开专题；专题进行中，可用小组件直接标记。</p>`,
      },
      {
        id: 'skills', title: '整理技能', summary: '会议速记、收工打卡、每周回顾……自动出卡片。',
        html: `
<p><span class="path">设置 → 整理 → 整理技能</span> 里是涛声会做的各种卡片，由你决定开哪些。卡片会放进“记忆”的当天里。</p>
<ul>
<li>官方技能：会议速记、收工打卡、每周回顾、情绪日记，以及新加的<strong>课堂笔记</strong>（上课时整理主题、要点，布置的作业进待办；默认关闭，需要时打开）。</li>
<li>每个技能都能改要求、复制一份改成自己的，也能新建；改之前可以先试跑看效果。</li>
<li>会议速记只看整理标成“会议”的时段，聊天、看视频不会被当成会议；资料和上次一样时不会重复出卡。</li>
<li>“说完自动识别”的技能（如会议速记）可以设<strong>推送时段</strong>，例如只在 8:00–22:00 推送；时段外出的卡照样进时间线，到点合成一条通知。定时技能的时间就是推送时间。</li>
<li>技能卡可以编辑：打开卡片点「编辑」，每一项（原话引用除外）都能改，改错了可以“恢复原稿”。改过的卡重新生成时会另出一张新卡，不覆盖。</li>
<li><strong>我的整理规则</strong>：在整理技能的「基础」里，一行一条补充自己的口径，比如“客户约的回电都算待办”。官方规则照常生效，冲突时以你写的为准；日常整理、重新整理和专题都会照着提，只影响以后的整理。</li>
</ul>`,
      },
      {
        id: 'todo', title: '待办与提醒', summary: '自动摘待办、语音加待办、闹钟级强提醒。',
        html: `
<ul>
<li>你自己要做的事（包括答应别人的）会自动变成待办，先放在「待确认」，点接受或忽略；别人答应你的、明确交给别人去做的不算。认不出是谁说的话也会放进「待确认」，由你决定留不留。说一句“发了”，相关待办会自动完成。</li>
<li>自动整理不生成备忘：要提醒自己做的事记成待办，号码、金额等记成关键信息。</li>
<li>同一件事已经在待办里（包括近期忽略过的），整理时不会重复新建；截止时间不同的仍然分开。</li>
<li>点开待办可以改内容、“和谁”和截止时间。长按待办可以多选，把重复的几条合并为一条。</li>
<li>手动添加：通知栏、长按桌面图标或小组件，随口说一句就能加。</li>
<li>待办页有周 / 月日历视图，过期的可以一键改到今天。</li>
<li><strong>加到手机日历</strong>：长按多选几条点「加入日历」，或在周视图里把这一周有日子的待办一次排进日历。可以换日历、当场给没日子的定个日子，加完 6 秒内可以撤销。之后在涛声里改时间或完成，日历里那条不跟着变。</li>
<li><strong>强提醒</strong>：给待办设具体的时间点，打开强提醒后到点会持续响铃震动，锁屏整屏提醒，直到你回应。第一次设置时，涛声会列出需要打开的系统功能，照着打开即可。</li>
</ul>`,
      },
      {
        id: 'things', title: '寻物', summary: '随口一句记下东西放哪，借出去的也记得。',
        html: `
<ul>
<li>说话时提到“钥匙放玄关第二个抽屉了”“充电宝借给小林了”，整理时会生成寻物确认卡，和待办一起出现在今天页的「待确认」里，点「记下」就入库。</li>
<li>在 <span class="path">记忆 → 按类 → 寻物</span> 看全部东西。看法有四种：全部、按地方（同一个抽屉、柜子里的归在一起）、带走了、借出去的。</li>
<li>右下角的按钮：点一下打字，按住说话。几样东西可以一起说，比如“护照放书柜第二层了，充电宝借给老王了”，会拆成几条让你确认。</li>
<li>点开一样东西能看它的经过：每次放在哪、谁说的、原话是什么；可以改名、记个新位置，借出去的点「已还回来了」。</li>
<li>物品记录随时间线整理更新；急用时在今天页点「现在整理」。搜不到时，去问问里问一句，会从原话里帮你找。</li>
</ul>`,
      },
      {
        id: 'footprint', title: '位置足迹', summary: '去过哪、待了多久，每个地点下挂着当时的事。',
        html: `
<h3>打开：设置 → 线索 → 位置足迹</h3>
<ol>
<li>打开「记录全天位置」。它跟着收音服务，约每 5 分钟记一个点，只存在手机本地；收音没开时足迹也不记。</li>
<li>定位权限选<strong>始终允许</strong>。只给“使用时允许”时，手机重启或系统拉起收音后可能记不到位置。</li>
<li>手机下拉菜单里的「位置信息」总开关也要开着。</li>
</ol>
<h3>地名</h3>
<ul>
<li>「显示地名」打开后，会把停留处的坐标发给手机系统的地理服务查地址；填了高德 Key 则发给高德。查过的地方存在本机，不重复查。</li>
<li>国内建议填高德 Web 服务 Key，地名更准。</li>
<li>点一个停留点或「最后位置」可以改名字，比如把写字楼名改成客户公司名；方圆约 150 米内以后都用这个名字。打开「这里是家」，时间轴就按这里算“在家”。</li>
</ul>
<h3>看一天</h3>
<ul>
<li>「时间轴」按地点分段上色，斜纹是在路上，灰色是没有记录；点一段看几点到几点、在哪。「路线」按经纬度画点和连线，没有地图底图。</li>
<li>在一个地方待够 10 分钟才算一次停留，更短的路过不会单独列出。</li>
<li>每个停留点下面列出这段时间里整理出的事，点开能看原话；事件卡片上也会标“📍 在哪”。</li>
</ul>
<h3>用起来</h3>
<ul>
<li>在问问里按地点问：“这周去了哪些地方，各聊了什么？”“上次在星河科技答应了什么？”</li>
<li><span class="path">设置 → 整理 → 推送通道 → 每日足迹</span>：每天定时推当天去过哪、各待多久；自定义接口另附结构化数据和定位点。位置会推到这个通道，注意保管。</li>
<li>某一天不想留，在页面底部点「清空这一天」。</li>
</ul>`,
      },
      {
        id: 'sleep', title: '夜间睡眠', summary: '记录几点睡、几点起，鼾声、咳嗽和梦话。',
        html: `
<h3>打开</h3>
<p><span class="path">设置 → 线索 → 夜间睡眠</span>，打开「夜里记录」。第一次会下载识别模型（约 27 MB），不需要打开环境音识别。模型下好之前，夜里只记声音曲线，可疑的声音先存下来，下好后再补做识别。</p>
<h3>怎么记</h3>
<ul>
<li>手机放床头，睡着后自动开始；早上解锁、拔充电线或关闹钟就自动结束。</li>
<li><strong>睡眠时段</strong>默认按你最近两周的作息自动定，也可以自己设。夜班、白天补觉可以「再加一段」，午睡可以单独打开。</li>
<li>和别人同屋睡，打开「同屋有人」，鼾声会写成“卧室里的鼾声”。</li>
<li>没充电且电量低于 30% 时，「睡前电量提醒」会提醒一次。</li>
</ul>
<h3>早上看什么</h3>
<ul>
<li>今天页“今日节奏”里点“昨晚”：几点上床、约几点入睡、几点起、醒了几次。</li>
<li>半夜醒来看了手机、放下又睡着，只记成“醒了一次”，并写明看了多久手机，比如“醒了（看手机 6 分）”。比平时早醒很多、闹钟还没响时，会先等一等看你会不会睡回去。</li>
<li>声音地图上点圆点回听；双指或双击放大，长按看几点几分、有多响。</li>
<li>拿不准的声音最多问你 3 段“是 / 不是”，越用越准。</li>
<li>睡前标上“侧睡”“开了加湿器”等情况，几晚后就能对比；每周一有周报。</li>
<li>可以按 7 / 30 / 90 天生成带图表的“给医生的一页”PDF。</li>
<li>想把声音存下来：在 <span class="path">设置 → 记录 → 录音管理 → 录音包</span> 导出时勾选「附上睡眠声音」，鼾声、咳嗽等片段按事件命名，放在“睡眠声音”文件夹。</li>
</ul>
<blockquote>由手机录音自动统计，仅供参考，不是医疗检查。</blockquote>`,
      },
      {
        id: 'calls', title: '通话录音', summary: '手机自己录，涛声来收：三步设置。',
        html: `
<p>安卓不允许第三方 App 录通话，但手机自带的电话 App 可以自动录。涛声只读这些录音，原文件不动、不删。</p>
<h3>第 1 步：打开手机的自动通话录音</h3>
<table>
<tr><th>小米 / 红米</th><td>电话 → 设置 → 通话录音 → 打开“自动录音所有通话”</td></tr>
<tr><th>华为 / 荣耀</th><td>电话 → 右上角 ⋮ → 设置 → 打开“通话自动录音” → 选“所有通话”</td></tr>
<tr><th>OPPO / 一加 / 真我</th><td>电话 → 设置 → 通话录音 → 打开“自动录音” → 选“所有通话”</td></tr>
<tr><th>vivo / iQOO</th><td>电话 → 设置 → 通话录音 → 打开“自动录音” → 选“所有通话”</td></tr>
<tr><th>三星</th><td>电话 → 右上角 ⋮ → 设置 → 录制通话 → 打开“自动录制通话”</td></tr>
</table>
<h3>第 2 步：先打一通测试电话</h3>
<p>没录过通话的手机，录音文件夹还不存在。随便打一通电话说几句，让手机先录一个。</p>
<h3>第 3 步：在涛声里添加</h3>
<p><span class="path">设置 → 记录 → 录音管理 → 自动导入文件夹 → 添加文件夹 → 通话录音</span>，涛声会直接打开到这款手机存录音的位置，点“使用此文件夹”。然后选已有录音怎么处理：只收新的、最近 7 天 / 30 天，或列出全部（点开哪通再转哪通，不花额度）。</p>
<p>涛声不读通讯录：对方显示名字还是号码，取决于手机录音时写进文件名的内容。号码不会发给任何服务。</p>
<blockquote>个人记录自己的通话一般没有问题。企业用来记录客户沟通，请遵守公司规定和当地法规，必要时提前告知对方。</blockquote>`,
      },
      {
        id: 'sync', title: '推送、备份与智能体', summary: '把记忆送到你常用的地方，换手机不丢。',
        html: `
<h3>推送通道：设置 → 整理 → 推送通道</h3>
<p>支持 PushPlus、企业微信机器人、Server 酱、飞书、钉钉、Telegram、邮件、Notion、腾讯 ima 笔记（可写进指定的笔记本）、同步文件夹（坚果云 / WebDAV / S3，可接 Obsidian）、自定义 Webhook。</p>
<ul>
<li>每个通道分几张卡片设置：<strong>推什么</strong>（每日回顾、待办、新整理的事、技能卡片、每日记忆文档，还有每晚睡眠、专题、物品，各通道能推的略有不同）、<strong>什么时候推</strong>（每样内容单独定时间，一天可以设多个）、<strong>推多久以前的</strong>。</li>
<li>也可以“每天一次，推前一天的完整内容”，推过的不再改动。</li>
<li>通道详情顶部显示下一次推什么、上一次成功没有，可以预览推出去长什么样；失败时写明原因。没有新内容时不连云端。</li>
</ul>
<h3>复制给智能体</h3>
<p>配置好同步文件夹后，在推送通道里点「复制给智能体」，把复制的内容粘贴给 Claude Code、Codex 等，它就能只读你的记忆库。想收回权限，删掉网盘的应用密码即可。</p>
<h3>备份：设置 → 通用 → 备份恢复</h3>
<ul>
<li><strong>默认已经在备份</strong>：没设过备份的，每晚自动备份到 Download（下载）/TaoSheng，保留 7 份，内容和手动备份一样完整（含各项密钥）。它能防卸载重装、清除数据，防不了手机丢失或损坏。</li>
<li>建议再开一个云端备份：坚果云、WebDAV（Nextcloud、群晖等）或 S3 兼容存储（阿里云、腾讯云、R2 等）。</li>
<li>可以设口令加密，保留 3 / 7 / 30 天版本，增量备份。</li>
<li>坚果云等网盘限流时，已传的部分保留，之后按额度自动从断点续传；升级 App 后不会从头重传。</li>
<li>换手机时在开箱向导第一页选「从备份恢复」，连设置和密钥一起恢复。</li>
</ul>
<h3 id="restore">找回以前的备份（同一台手机重装后）</h3>
<ol>
<li>打开 <span class="path">设置 → 通用 → 备份恢复</span>，点「找回以前的备份」。</li>
<li>在弹出的页面里打开 Download/TaoSheng，选日期最新的那个文件夹。</li>
<li>点「从本机文件夹恢复全部」。</li>
</ol>`,
      },
    ],
  },
  en: {
    title: 'Getting started — TaoSheng',
    desc: 'The TaoSheng guide: install and first run, choosing transcription and LLM, the official service, keeping it alive in the background, voiceprints, topics, digest skills, todos, things, places, sleep tracking, call recordings, push, backup and AI agents.',
    lead: 'Everything from install to daily use in one place. Not sure where to begin? Read the first three chapters in order.',
    toc: 'Contents',
    help: 'Still stuck?',
    helpBody: 'Export a diagnostic log from Settings → General → Diagnostics and open a GitHub issue with your phone model and Android version.',
    helpBodyCc: 'Export a diagnostic log from Settings → General → Diagnostics and email it to us with your phone model and Android version.',
    chapters: [
      {
        id: 'start', title: 'Install & first run', summary: 'Download, install, and finish the wizard in three minutes.',
        html: `
<h3>Install</h3>
<ol>
<li>Tap “Download for Android”. The APK (about 105 MB) comes from the ModelScope mirror.</li>
<li>Open the APK on your phone. If Android warns about unknown sources, allow this install.</li>
<li>You need Android 10+ on a 64-bit (arm64) phone — nearly every recent phone qualifies.</li>
</ol>
<blockquote>Only trust the officially signed APK. The certificate fingerprint and SHA-256 are on <a href="/en/download#verify">Install &amp; verify</a>.</blockquote>
<h3>Setup wizard (about 3 minutes)</h3>
<ol>
<li><strong>Permissions</strong> — The app explains microphone access, notifications and battery settings before Android asks. The release APK includes the transcription model. By default, transcription runs offline on your phone.</li>
<li><strong>Digest model</strong>: the default is the <a href="#official">official digest service</a> — no other sign-up, pay per use in credits. To use your own key, tap “I have my own LLM key” → “Get a DeepSeek key”, create and copy a key, and TaoSheng picks it up from the clipboard and tests it. You can skip this for now.</li>
<li><strong>Say something</strong>: once the model is ready, speak a sentence and see the transcript, events and todos appear.</li>
<li><strong>Optional</strong>: keep-alive, backup, push and places. Set up <a href="#background">keep-alive</a> first.</li>
</ol>
<p>TaoSheng backs up every night to Download/TaoSheng on your phone, no setup needed. Switching phones? Tap “Restore from backup” on the wizard’s first page. Reinstalled on the same phone? See <a href="#sync">Backup</a>.</p>
<h3>The four tabs</h3>
<table>
<tr><th>Today</th><td>Listening status, the day’s rhythm, things to confirm and the timeline. Switch the timeline title to “Lines” to read transcripts as soon as they are ready, before they are organized. The magnifier searches lines and events.</td></tr>
<tr><th>Ask</th><td>Type a question like “What did I promise this week?” Answers cite the original lines. Sleep, places, screen time and calls are searchable too.</td></tr>
<tr><th>Memory</th><td>Daily reviews, key facts, starred items, ideas and skill cards.</td></tr>
<tr><th>Todo</th><td>To confirm / doing / done. Swipe left to star, right to delete.</td></tr>
</table>
<p>The <span class="path">Official service</span> entry at the top of Settings shows your credit balance. Below it are four groups: <span class="path">Capture</span>, <span class="path">Digest</span>, <span class="path">Context</span> (ambient sound, screen time, places, sleep) and <span class="path">General</span>. Search at the top — try “battery”.</p>
<p class="note">The app’s interface is currently in Chinese; menu names here are translated.</p>`,
      },
      {
        id: 'models', title: 'Choosing transcription and LLM', summary: 'Local or cloud? Which provider? One table.',
        html: `
<p>TaoSheng works in two steps: <strong>transcribe</strong> speech to text, then let an <strong>LLM organize</strong> it into events, todos and memories. You choose each independently.</p>
<h3>Transcription: Settings → Capture → Transcription</h3>
<table>
<tr><th>On-device (default)</th><td>SenseVoice transcribes offline and supports speaker separation. Six Snapdragon chips have built-in NPU models. Compatible Kirin phones can try HiAI after a self-test. If acceleration is unavailable, the app uses the CPU and adjusts parallelism to battery level, temperature and available memory.</td></tr>
<tr><th>Official cloud</th><td>More accurate without getting your own key. Billed in credits by audio length, off by default; turning it on explains that it costs more and that audio passes through the official server (not stored). Set a daily credit limit; past it, the rest of the day falls back to on-device.</td></tr>
<tr><th>Doubao</th><td>Faster and more accurate. Use a Doubao speech API key, or a Volcengine Agent Plan key.</td></tr>
<tr><th>Alibaba Qwen</th><td>Lots of multi-person conversation; the service separates speakers itself.</td></tr>
<tr><th>Custom</th><td>Your own OpenAI-compatible service, with per-line timing and speakers.</td></tr>
</table>
<h3>Phone playback: Settings → Capture → Playback</h3>
<p>Choose what happens when your phone itself plays music or video: don’t record / don’t transcribe / don’t digest / record as usual, with a comparison table on the page. The default is record as usual, so nothing you say is missed; the program’s audio is marked as grey “media” and never becomes todos. Set any app on its own — for example, don’t record a video app you scroll a lot. Headphones and Bluetooth playback aren’t affected.</p>
<h3>LLM: Settings → Digest → Digest model</h3>
<ul>
<li>No key needed with the <a href="#official">official digest service</a>, billed in credits. You can also use credits only as a fallback when your own key fails (opt-in, off by default).</li>
<li>Your own key: the wizard gets you a DeepSeek key in a tap.</li>
<li>A dozen built-in providers (Doubao, Qwen, Kimi, Zhipu…) with one-tap switching and balance alerts.</li>
<li>Any OpenAI-compatible endpoint, custom headers, or a self-hosted model on your LAN.</li>
<li>With several models configured, it fails over automatically when the main one is down or out of credit.</li>
<li>With your own key, “Test connection” checks it and explains recent failures; the Digest model page’s “Digest health” shows each model’s recent missed lines, missing titles and format errors.</li>
<li>“Think before digesting” is on by default: fewer, more accurate todos. With your own key it costs about 2–3× as much and is slower; turn it off in <span class="path">Settings → Digest → Digest model</span>.</li>
</ul>
<blockquote>Fully on your own devices: on-device transcription plus a LAN-hosted model.</blockquote>
<h3>Fixing what the digest got wrong</h3>
<ul>
<li>Every todo, promise, key fact, idea and decision can be edited; todos also let you change “with whom”.</li>
<li>Wrong name? Tap it and rename it for every event that day, or just this one.</li>
<li>After you edit the transcript, the event keeps a “Transcript edited · Re-digest” marker until you re-digest or dismiss it.</li>
<li>Your edits survive later re-digests.</li>
<li>Ideas, key facts, decisions and knowledge can all be deleted: open one and tap “Delete”, long-press to select several, or swipe right twice like a todo. Only that item goes; the event and transcript stay.</li>
</ul>`,
      },
      {
        id: 'official', title: 'Official service', summary: 'No API keys needed; pay per use in credits.',
        html: `
<p>Use digest, Ask and cloud transcription without getting keys from any provider: TaoSheng offers an official service, paid per use in credits. If you use your own keys, nothing changes — the official service is never used or charged unless you turn it on.</p>
<ul>
<li><span class="path">Settings → Official service</span> shows your balance and usage.</li>
<li>Digest and Ask: pick “Official digest service” as the digest model. Cloud transcription is a separate switch; on-device transcription stays free.</li>
<li>Fallback only: keep your own keys and opt in to use the official service only when they fail.</li>
<li>The official server only relays your audio and text; it doesn’t store them or use them for training.</li>
</ul>
<p class="note">The official service is currently offered in the Chinese edition.</p>`,
      },
      {
        id: 'background', title: 'Keep it running', summary: 'Per-brand keep-alive settings — the step that matters most.',
        html: `
<p>Android vendors restrict background apps differently. If this isn’t set up, the usual symptom is “it stopped recording after a while”.</p>
<p>The app walks you through it in <span class="path">Settings → Capture → Recording</span>.</p>
<table>
<tr><th>Xiaomi / Redmi / HyperOS</th><td>Enable <strong>Autostart</strong>; set battery to <strong>No restrictions</strong>.</td></tr>
<tr><th>Huawei / Honor / HarmonyOS</th><td>In App launch, set TaoSheng to <strong>Manage manually</strong> with all three switches on.</td></tr>
<tr><th>Other brands</th><td>Look for autostart, background activity and battery optimization; allow TaoSheng.</td></tr>
</table>
<ul>
<li><strong>Voice assistant wake word stops working?</strong> Many phones pause wake-word detection while another app records. Long-press the power button instead.</li>
<li><strong>Battery?</strong> About 0.5% per hour in testing, because it records only speech.</li>
</ul>`,
      },
      {
        id: 'voiceprint', title: 'Voiceprints', summary: 'Teach it your voice and the people around you.',
        html: `
<ol>
<li>Open <span class="path">Settings → Capture → People → Me</span> and read the three short passages aloud.</li>
<li>For others, long-press a line on Today and choose “Who is this”. Once is enough.</li>
<li>Every sample can be replayed or deleted.</li>
</ol>
<p>Voiceprints (CAM++) are computed and matched on the phone and never uploaded.</p>`,
      },
      {
        id: 'topic', title: 'Topics & bookmarks', summary: 'Meetings, classes and calls, with notes at the end.',
        html: `
<ol>
<li>On Today, tap <strong>◉ Topic</strong> on the orange card and pick meeting, class, call/interview or script.</li>
<li>It organizes as you go in ten-minute blocks, so notes arrive soon after you finish — even when speakers are unknown.</li>
<li>Notes open with a summary and conclusions for the whole session; key points come in half-hour sections of 3–5 items each. Action items only include things someone agreed to or was assigned; decisions only what was clearly settled.</li>
<li>Tap the star on Today to mark a moment. Hold it to review marks, add notes or replay matching audio. Swipe left on the timeline to star a whole event.</li>
<li>Pause, resume, schedule ahead, or select a past time range afterwards.</li>
</ol>`,
      },
      {
        id: 'skills', title: 'Digest skills', summary: 'Meeting notes, end-of-day check-ins, weekly reviews — as cards.',
        html: `
<p><span class="path">Settings → Digest → Skills</span> lists the cards TaoSheng can make; you choose which to turn on. Cards go into that day in Memory.</p>
<ul>
<li>Built-in skills: meeting notes, end-of-day check-in, weekly review, mood diary, and the new <strong>class notes</strong> (topics and key points from a class, homework goes to todos; off by default).</li>
<li>Edit a skill’s instructions, copy it into your own version, or create one; try it on real data before saving.</li>
<li>Meeting notes only look at stretches the digest labels as a meeting, so chats and videos are not written up as meetings; unchanged input does not produce a repeat card.</li>
<li>Skills that run after each digest (like meeting notes) can have a <strong>push window</strong>, e.g. 8:00–22:00. Cards made outside it still appear in the timeline and are sent as one notification when the window opens.</li>
<li>Cards are editable: open one and tap “Edit”. Every field except quotes can be changed, with “Restore original” to undo. Re-generating creates a new card instead of overwriting an edited one.</li>
<li><strong>My digest rules</strong>: under “Basics” in Skills, add your own rules one per line, such as “callbacks clients ask for are todos”. The built-in rules still apply, and yours win when they conflict. Daily digests, re-digests and topics all follow them; only future digests change.</li>
</ul>`,
      },
      {
        id: 'todo', title: 'Todos & reminders', summary: 'Automatic todos, voice todos, alarm-grade reminders.',
        html: `
<ul>
<li>Things you need to do (including what you promised others) become todos under “To confirm”; what others promised you, or work clearly handed to someone else, doesn’t. Lines from an unrecognized speaker also land in “To confirm” for you to decide. Say “sent it” later and the matching todo completes itself.</li>
<li>Automatic digests don’t create memos: reminders become todos, and numbers or amounts become key facts.</li>
<li>If the same thing is already a todo (or one you recently ignored), it isn’t added again; different due times stay separate.</li>
<li>Open a todo to edit its text, “with whom” and due time. Long-press to select several and merge duplicates into one.</li>
<li>Add by voice from the notification, a long-press on the app icon, or the widget.</li>
<li>Week/month calendar views; move overdue items to today in one tap.</li>
<li><strong>Add to phone calendar</strong>: long-press to select several to-dos and tap “Add to calendar”, or schedule a whole week from the week view. Pick the calendar, give undated items a day on the spot, and undo within 6 seconds. Later edits in TaoSheng do not change the calendar entry.</li>
<li><strong>Alarm reminders</strong> ring and vibrate full-screen on the lock screen until you respond. The app lists the system switches needed the first time.</li>
</ul>`,
      },
      {
        id: 'things', title: 'Things', summary: 'Say where you put something; it remembers, loans included.',
        html: `
<ul>
<li>Mention “keys are in the second hallway drawer” or “lent the power bank to Lin” and the digest creates a confirmation card, shown with todos under “To confirm” on Today. Tap “Save”.</li>
<li>See everything in <span class="path">Memory → Type → Things</span>, viewed as All, By place (one drawer or cabinet per card), Taken, or Lent out.</li>
<li>The button at the bottom right: tap to type, hold to speak. Several things at once work — “passport on the second bookshelf, power bank lent to Wang” is split into separate cards to confirm.</li>
<li>Open a thing to see its history — every spot, when and the original words. Rename it, record a new spot, or tap “Returned” for loans.</li>
<li>Records update as your timeline is organized; tap “Organize now” on Today if it’s urgent. Can’t find it? Ask — it searches what you said.</li>
</ul>`,
      },
      {
        id: 'footprint', title: 'Places', summary: 'Where you went, how long you stayed, and what was said there.',
        html: `
<h3>Turn it on: Settings → Context → Places</h3>
<ol>
<li>Turn on “Record location all day”. It runs with the listening service, records a point about every five minutes, and keeps it on the phone. No listening, no places.</li>
<li>Set location permission to <strong>Allow all the time</strong>. With “only while using”, it may miss locations after a reboot.</li>
<li>Keep the system Location switch on.</li>
</ol>
<h3>Place names</h3>
<ul>
<li>With “Show place names” on, stay coordinates are sent to the system geocoder — or to AMap if you add a key — and results are cached on the phone.</li>
<li>In mainland China, an AMap Web Service key gives better names.</li>
<li>Tap a stay or “Last location” to rename it, for example to the client’s company; the name applies within about 150 m. Mark “This is home” to count it as home.</li>
</ul>
<h3>Your day</h3>
<ul>
<li>The timeline colors each place, hatches travel and greys out gaps; tap a segment for times and place. “Route” draws points by coordinates, without a base map.</li>
<li>Ten minutes in one place counts as a stay; shorter stops aren’t listed.</li>
<li>Each stay lists what was organized during it, with the original words; event cards show “📍 where”.</li>
</ul>
<h3>Putting it to work</h3>
<ul>
<li>Ask by place: “Where did I go this week and what did we talk about?”</li>
<li><span class="path">Settings → Digest → Push channels → Daily places</span> sends each day’s places and durations; custom endpoints also get structured data and points. Locations go to that channel, so keep it private.</li>
<li>Don’t want a day kept? “Clear this day” is at the bottom.</li>
</ul>`,
      },
      {
        id: 'sleep', title: 'Sleep', summary: 'Bedtime, wake time, snoring, coughs and sleep talk.',
        html: `
<p>Turn it on in <span class="path">Settings → Context → Sleep</span>. A 27 MB recognition model downloads first; until then only the sound curve is kept and suspicious clips wait to be recognized.</p>
<ul>
<li>Starts when you fall asleep, ends when you unlock, unplug or dismiss your alarm.</li>
<li>The sleep window follows your last two weeks automatically, or set it yourself. Add naps, night shifts and daytime sleep.</li>
<li>Sharing a room? Turn on “Someone else in the room” and snoring is labeled “in the bedroom”.</li>
<li>Woke up, checked your phone and fell back asleep? That counts as one wake-up, with the screen time noted, not the end of the night.</li>
<li>In the morning, open “Last night”: tap dots to replay, pinch to zoom, answer up to three yes/no questions to improve accuracy.</li>
<li>Tag nights (“side sleeping”, “humidifier on”) to compare; weekly report every Monday; a one-page PDF for your doctor over 7/30/90 days.</li>
<li>To keep the audio, tick “Include sleep sounds” when exporting from <span class="path">Settings → Capture → Recording → Recording pack</span>; snores, coughs and other clips are named by event in a “Sleep sounds” folder.</li>
</ul>
<blockquote>Estimated from phone audio. For reference only, not a medical test.</blockquote>`,
      },
      {
        id: 'calls', title: 'Call recordings', summary: 'Your phone records, TaoSheng collects.',
        html: `
<ol>
<li>Turn on automatic call recording in your phone’s own Phone app settings.</li>
<li>Make one test call so the recordings folder exists.</li>
<li>In TaoSheng: <span class="path">Settings → Capture → Recording → Auto-import folders → Add → Call recordings</span>, then choose how to handle existing recordings.</li>
</ol>
<p>TaoSheng never reads your contacts and never sends numbers to any service. Follow local law when recording calls.</p>`,
      },
      {
        id: 'sync', title: 'Push, backup & agents', summary: 'Send your memory where you work, and never lose it.',
        html: `
<h3>Push: Settings → Digest → Push channels</h3>
<p>PushPlus, WeCom bots, ServerChan, Lark, DingTalk, Telegram, email, Notion, Tencent ima notes (into a notebook you choose), a sync folder (WebDAV / Nutstore / S3, works with Obsidian) and custom webhooks.</p>
<ul>
<li>Each channel is set up in a few cards: <strong>what to push</strong> (daily reviews, todos, new digests, skill cards, daily memory docs, plus nightly sleep, topics and things; options vary by channel), <strong>when</strong> (each item on its own schedule, several times a day if you like) and <strong>how far back</strong>.</li>
<li>Or push once a day with the previous day’s complete content, which never changes afterwards.</li>
<li>The channel page shows what goes next and whether the last push worked, with a preview; failures say why. Nothing changes, nothing is sent.</li>
</ul>
<h3>Copy for agent</h3>
<p>With a sync folder set up, tap “Copy for agent” and paste into Claude Code or Codex for read-only access to your memory. Revoke by deleting the app password.</p>
<h3>Backup: Settings → General → Backup</h3>
<p>By default TaoSheng backs up every night to Download/TaoSheng (7 copies, keys included). That survives a reinstall but not a lost phone, so add WebDAV, Nutstore or S3-compatible storage too; passphrase encryption and 3/7/30-day versions are available. If Nutstore or another drive rate-limits you, uploaded parts are kept and the backup resumes on its own. Restore on a new phone from the setup wizard.</p>
<p>Reinstalled on the same phone: <span class="path">Settings → General → Backup → Find earlier backups</span>, open Download/TaoSheng, pick the newest folder, then tap “Restore all from local folder”.</p>`,
      },
    ],
  },
};
