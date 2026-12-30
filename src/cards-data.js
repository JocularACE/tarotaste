(function (root) {
  'use strict';

  var CARDS = [
    // ================= 22 张大阿卡纳 (0 - 21) =================
    {
      id: 0, num: '0', zhName: '愚者', enName: 'THE FOOL', arcana: 'major', suit: null, element: '风',
      uprightKeywords: ['新起点', '轻装出发', '信任直觉', '未知机遇'],
      reversedKeywords: ['鲁莽行事', '准备不足', '逃避现实', '犹豫不决'],
      uprightMeaning: '你正站在全新周期的起点，尚未被既有规则与包袱束缚。对未知保持开放与好奇，往往比过度计算更能推开第一扇门。',
      reversedMeaning: '行动热情跑在了准备前面，或者因为害怕犯错而在悬崖边反复拖延。此刻最需要分清“真正的直觉”与“不想面对后果的冲动”。',
      uprightDecision: '可以小步开启新尝试，不必等到百分之百完美再动身；但要提前定好底线和止损点。',
      reversedDecision: '先暂缓重注与辞职类不可逆决定，把关键风险、资金缓冲和后备方案核查清楚。',
      imagery: '肩扛行囊、手持白玫瑰的旅人面向阳光迈向崖边，脚边小白犬吠叫提醒。'
    },
    {
      id: 1, num: 'I', zhName: '魔术师', enName: 'THE MAGICIAN', arcana: 'major', suit: null, element: '风',
      uprightKeywords: ['资源齐备', '高效执行', '创造转化', '清晰表达'],
      reversedKeywords: ['分散精力', '夸大承诺', '操控倾向', '能力受阻'],
      uprightMeaning: '你手中已经具备推进目标所需的核心工具、信息与人脉。关键不在于继续等待外援，而是把想法转化为具体动作。',
      reversedMeaning: '想法虽多却迟迟落不了地，或者有人在沟通中刻意掩盖真实条件、过度包装。能量分散会让本来稳赢的局面失焦。',
      uprightDecision: '主动拿回主导权，把资源集中在一个明确抓手上，立刻启动最小可行行动。',
      reversedDecision: '核实对方承诺是否兑现过，同时砍掉多余支线任务，停止同时开太多战线。',
      imagery: '头顶无限符号的术士一手指天一手指地，桌上摆齐权杖、圣杯、宝剑与星币。'
    },
    {
      id: 2, num: 'II', zhName: '女祭司', enName: 'THE HIGH PRIESTESS', arcana: 'major', suit: null, element: '水',
      uprightKeywords: ['安静观察', '内在直觉', '隐藏信息', '暂缓表态'],
      reversedKeywords: ['压抑感受', '流言误导', '过度防备', '忽视信号'],
      uprightMeaning: '事情的真相尚未完全浮出水面，此刻急于追问或强推反而会打草惊蛇。保持安静、观察细节与倾听直觉，会比喧嚣争辩看得更清。',
      reversedMeaning: '你可能正在刻意忽视早已出现的违和感，或者被外界嘈杂意见干扰了独立判断。过度封闭也会让原本可解的问题闷在心底。',
      uprightDecision: '先按兵不动，不急着下结论或公开底牌；把收集到的零碎线索静置一两天再看。',
      reversedDecision: '把真正让你不安的那一点写下来核对事实，别假装没事，也别轻信二手传闻。',
      imagery: '黑白双柱之间静坐的女祭司手持律法卷轴，背后垂挂石榴帷幕，脚下踏着新月。'
    },
    {
      id: 3, num: 'III', zhName: '皇后', enName: 'THE EMPRESS', arcana: 'major', suit: null, element: '土',
      uprightKeywords: ['丰盛滋养', '自然成长', '创造力', '身心舒适'],
      reversedKeywords: ['过度消耗', '停滞依赖', '创意枯竭', '忽视自我'],
      uprightMeaning: '这是一段适合培育、打磨与长期投入的阶段。当你愿意给予耐心与足够养分，关系、项目或作品都会自然显现成果。',
      reversedMeaning: '你可能一直在单方面付出却忽略了自身补给，或在舒适区里失去推进动力。有时过度照料也会剥夺他人承担责任的机会。',
      uprightDecision: '顺着长期价值投入，优化环境与节奏，把身体状态和生活质量放回优先级。',
      reversedDecision: '先回收过度外溢的精力，给关系与工作设定清楚边界，别用硬撑换取表面和谐。',
      imagery: '戴十二星冠的皇后倚坐软垫，麦田与溪流在身旁铺展，盾牌上刻着金星符号。'
    },
    {
      id: 4, num: 'IV', zhName: '皇帝', enName: 'THE EMPEROR', arcana: 'major', suit: null, element: '火',
      uprightKeywords: ['秩序结构', '边界清晰', '理性担当', '稳固根基'],
      reversedKeywords: ['固执僵化', '过度控制', '权责混乱', '缺乏弹性'],
      uprightMeaning: '眼下局面需要规则、框架与明确拍板，而不是靠感觉临时应付。建立清晰的流程、预算与责任归属，能立刻带来安全感。',
      reversedMeaning: '过于僵硬地抓着权威不放，会扼杀合作中的弹性与新想法；反过来也可能表现为内部缺乏规则、关键时刻无人负责。',
      uprightDecision: '把目标拆成书面规则、时间表和硬指标，果断定边界并按原则执行。',
      reversedDecision: '检查自己是在解决问题还是在维护面子；必要时放权，或重建明确可执行的秩序。',
      imagery: '石座上的皇帝手握安卡权杖与金球，四只公羊头雕饰象征坚定意志与疆界。'
    },
    {
      id: 5, num: 'V', zhName: '教皇', enName: 'THE HIEROPHANT', arcana: 'major', suit: null, element: '土',
      uprightKeywords: ['传统方法', '可靠导师', '规则共识', '体系学习'],
      reversedKeywords: ['打破成规', '教条束缚', '盲从权威', '理念分歧'],
      uprightMeaning: '成熟的经验、标准流程与值得信赖的前辈，此刻能帮你少走大量弯路。遵循已被验证的方法论，比另起炉灶更稳妥。',
      reversedMeaning: '旧规则或许已经不再贴合你当前的处境，继续机械服从只会消耗灵气。同时要警惕因为逆反情绪而盲目推翻一切。',
      uprightDecision: '优先求助有实战经验的导师或专业机构，按成熟规范推进考核、签约与合作。',
      reversedDecision: '保留真正有用的底层常识，果断删掉只剩形式主义的旧规矩，探索更适合自己的路径。',
      imagery: '三重冠教皇坐于双柱间举手赐福，前方两位学徒聆听教诲，脚下交叉两把钥匙。'
    },
    {
      id: 6, num: 'VI', zhName: '恋人', enName: 'THE LOVERS', arcana: 'major', suit: null, element: '风',
      uprightKeywords: ['真诚契合', '价值对齐', '重要选择', '合作共鸣'],
      reversedKeywords: ['价值冲突', '摇摆难决', '失衡妥协', '沟通错位'],
      uprightMeaning: '这不仅指向情感联结，更指向一次基于价值观的郑重抉择。只有真正认同并愿意为之承担代价的选项，才能走得长远。',
      reversedMeaning: '你或许在表面迎合他人期待，内心却早已出现裂痕；或者在两个选项之间只想留着全部退路，反而两边都落不稳。',
      uprightDecision: '对照你最看重的长期原则来做取舍，确认双方期待与投入是否真正对齐。',
      reversedDecision: '直面回避已久的分歧，明确“放弃什么”之后再决定“选择什么”，别再模棱两可。',
      imagery: '阳光天使张开双翼庇佑男女，男子身后是火焰之树，女子身后是智慧之树与盘蛇。'
    },
    {
      id: 7, num: 'VII', zhName: '战车', enName: 'THE CHARIOT', arcana: 'major', suit: null, element: '水',
      uprightKeywords: ['坚定推进', '自律掌控', '突破阻力', '目标聚焦'],
      reversedKeywords: ['失控偏航', '用力过猛', '内耗拉扯', '缺乏方向'],
      uprightMeaning: '只要方向清晰且能统合内心矛盾，你有足够意志力冲破眼前僵局。胜利来自持续自律的推进力，而非等待风平浪静。',
      reversedMeaning: '看似忙碌冲刺，实则两股相反念头正在互相拖拽，越用力越容易跑偏。先停下来校准方向，比踩油门更重要。',
      uprightDecision: '锁定一个单一目标，排除无关干扰，设定明确截止时间全速推进。',
      reversedDecision: '先暂停硬冲，理清内部冲突到底卡在哪一步；确认终点没变再重新发车。',
      imagery: '披甲御者立于星空华盖战车之上，以意志驾驭一黑一白两头反向静卧的狮身人面兽。'
    },
    {
      id: 8, num: 'VIII', zhName: '力量', enName: 'STRENGTH', arcana: 'major', suit: null, element: '火',
      uprightKeywords: ['柔韧定力', '自我驯服', '耐心包容', '内在勇气'],
      reversedKeywords: ['信心动摇', '压抑失控', '自我怀疑', '消耗耐性'],
      uprightMeaning: '真正的掌控不是强硬对抗，而是用稳定、温柔且坚定的态度化解躁动。当你安抚住自己的焦虑，外在棘手局面也会随之软化。',
      reversedMeaning: '你最近可能被疲惫或自我怀疑吞没，表面强撑却在细节里容易突然失控。硬逼自己“必须坚强”只会加深内耗。',
      uprightDecision: '放弃硬碰硬的强压手段，用持续耐心与清晰底线去化解僵局或谈判对象。',
      reversedDecision: '先稳住情绪与精力，允许自己降速休整；把困难拆小，逐件恢复掌控感。',
      imagery: '头顶无限符号的白衣女子双手轻柔抚合雄狮之口，花环缠绕于她与狮颈之间。'
    },
    {
      id: 9, num: 'IX', zhName: '隐士', enName: 'THE HERMIT', arcana: 'major', suit: null, element: '土',
      uprightKeywords: ['独处反思', '沉淀真相', '慢行自省', '寻求明灯'],
      reversedKeywords: ['孤立封闭', '过度钻牛角尖', '抗拒沟通', '迷失方向'],
      uprightMeaning: '此刻最珍贵的答案不在热闹的外部建议里，而在你安静下来之后的内心盘点。短暂抽离喧嚣，会让你看清真正重要的线索。',
      reversedMeaning: '独处演变成了回避连接或无效反刍，越想越窄。当思考不再产生新信息时，正是重新走回人群核对现实的时刻。',
      uprightDecision: '主动留出不受打扰的整块时间复盘得失，暂时减少无效社交与跟风决策。',
      reversedDecision: '停止一个人闷头猜想，找一位靠谱且客观的人聊聊你的顾虑，打破信息回声室。',
      imagery: '灰袍长者立于雪山之巅，一手拄长杖，一手高举内含六芒星光芒的提灯。'
    },
    {
      id: 10, num: 'X', zhName: '命运之轮', enName: 'WHEEL OF FORTUNE', arcana: 'major', suit: null, element: '火',
      uprightKeywords: ['局势转折', '周期更替', '顺势把握', '意外契机'],
      reversedKeywords: ['进展延误', '逆周期阻滞', '反复波动', '抗拒变化'],
      uprightMeaning: '事情正进入新的轮转节点，外部环境的变化正在重排你的筹码。认清周期并灵活借势，远比死守旧剧本更能获益。',
      reversedMeaning: '你正处在节奏卡顿或运气偏沉的区间，强求立刻翻盘只会徒增摩擦。把变化视为周期必经的回落，静待下一个窗口。',
      uprightDecision: '敏锐捕捉新出现的窗口与机会，保留灵活性，别把计划锁死得太僵硬。',
      reversedDecision: '暂停赌运气的激进操作，转入防守、维护与蓄力，把你能控的部分先做稳。',
      imagery: '刻有 TARO 字母的转轮悬于云间，四角翼兽手捧书卷，轮侧蛇与阿努比斯升降循环。'
    },
    {
      id: 11, num: 'XI', zhName: '正义', enName: 'JUSTICE', arcana: 'major', suit: null, element: '风',
      uprightKeywords: ['客观权衡', '因果清晰', '契约兑现', '坦诚公正'],
      reversedKeywords: ['判断偏颇', '逃避责任', '条款失衡', '结果延迟'],
      uprightMeaning: '事情正在严格按照事实、证据与先前投入来结算。放下情绪滤镜，公平看待自己与他人的责任，就能做出站得住脚的判断。',
      reversedMeaning: '天平可能正在倾斜——要么有人在回避应担的后果，要么你因为主观偏好忽略了显而易见的漏洞与不对等条款。',
      uprightDecision: '依据数据、合同与真实记录做判断，该认错的坦然认错，该争取的按理据谈。',
      reversedDecision: '暂缓签署或口头拍板，重新审查合同细节、权责分配与潜在双标问题。',
      imagery: '端坐石椅的正义女神左手持平衡金天平，右手高举笔直双刃剑，背后垂紫幕。'
    },
    {
      id: 12, num: 'XII', zhName: '倒吊人', enName: 'THE HANGED MAN', arcana: 'major', suit: null, element: '水',
      uprightKeywords: ['换位视角', '主动暂停', '短期舍弃', '静待成熟'],
      reversedKeywords: ['无谓牺牲', '僵持消耗', '抗拒放手', '拖延不决'],
      uprightMeaning: '当前并非用力推进的时刻，反而需要主动停下、倒过来看问题。暂时的等待与小额舍弃，能让你避开更大的盲区并看到新解。',
      reversedMeaning: '你可能正在为早就没回报的执念继续付出，或是单纯卡在原地白白内耗。没有洞见的等待只会变成拖延。',
      uprightDecision: '先停手观察，尝试从对方视角或反面假设重审局势，别急着强扭进度。',
      reversedDecision: '及时止损没有反馈的付出，问自己“如果从零开始，我还会再选它吗”。',
      imagery: '男子单足倒悬于 T 形生机木架之上，双臂后背成三角，头颅四周泛起金色光环。'
    },
    {
      id: 13, num: 'XIII', zhName: '死神', enName: 'DEATH', arcana: 'major', suit: null, element: '水',
      uprightKeywords: ['彻底终结', '旧局清零', '蜕变新生', '断舍离'],
      reversedKeywords: ['抗拒结束', '反复拉扯', '缓慢腐朽', '不甘放手'],
      uprightMeaning: '某个旧阶段、关系模式或无效方案已经走到自然尽头。干脆利落完成告别与清理，腾出的空间才能真正迎来下一个周期。',
      reversedMeaning: '明知已经无法回头，却因留恋沉没成本而不断续命，让结束过程变得格外漫长痛苦。滞留不会保留旧物，只会耽误新生。',
      uprightDecision: '正视不可逆的结束，正式关停旧项目、旧习惯或旧期待，把精力留给下一程。',
      reversedDecision: '写下最不想放手的那件事和它真实还能给你的价值，分步骤体面退场。',
      imagery: '黑甲骑士手举白玫瑰旗缓缓前行，远方双塔之间金日初升，河水流向新岸。'
    },
    {
      id: 14, num: 'XIV', zhName: '节制', enName: 'TEMPERANCE', arcana: 'major', suit: null, element: '火',
      uprightKeywords: ['动态平衡', '耐心调和', '循序渐进', '化繁为简'],
      reversedKeywords: ['失衡极端', '急于求成', '混杂混乱', '节奏失调'],
      uprightMeaning: '答案不在非黑即白的极端选项里，而在精准调配比例与节奏之中。保持克制、边试边调，反而能稳稳融合看似冲突的需求。',
      reversedMeaning: '你可能正在两个极端之间来回摆动，或者贪快一口气把太多变量混在一起。缺乏节奏感会让好材料也配出糟糕结果。',
      uprightDecision: '采取折中与渐进策略，一次只调整一个变量，留意长期可持续的平衡点。',
      reversedDecision: '停掉“要么全有要么全无”的冲动，先恢复作息、开支与工作量的基本均衡。',
      imagery: '羽翼天使一足踏水一足踏陆，将两只金杯中的水流平稳往复倾注，小径通向远山朝阳。'
    },
    {
      id: 15, num: 'XV', zhName: '恶魔', enName: 'THE DEVIL', arcana: 'major', suit: null, element: '土',
      uprightKeywords: ['欲望执念', '隐形束缚', '短视诱惑', '依赖循环'],
      reversedKeywords: ['觉察挣脱', '打破成瘾', '松开锁链', '重拾自由'],
      uprightMeaning: '眼前的诱惑或关系里掺杂着强烈的控制、焦虑或短期快感。留意那些挂在脖子上的松弛铁链——很多时候束缚你的正是不肯放下的欲望。',
      reversedMeaning: '你已经开始看清这段消耗循环的运作机制，觉醒本身就是松绑的第一步。只要持续保持清醒，就能一步步抽离出来。',
      uprightDecision: '审视这个决定背后是“真正想要”还是“害怕失去/贪图省事”，警惕隐性代价。',
      reversedDecision: '趁清醒立刻切断一个最小但具体的消耗源（熬夜、冲动消费、有毒拉扯）。',
      imagery: '黑岩高台上的有翼恶魔垂掌向下，下方男女颈系松弛铁链立于底座两侧。'
    },
    {
      id: 16, num: 'XVI', zhName: '高塔', enName: 'THE TOWER', arcana: 'major', suit: null, element: '火',
      uprightKeywords: ['突发剧变', '假象坍塌', '被迫清醒', '重建契机'],
      reversedKeywords: ['延后爆雷', '小震预警', '勉强修补', '内部松动'],
      uprightMeaning: '建立在脆弱假设或逃避之上的旧结构，可能正遭遇一次突然却彻底的击穿。虽然当下刺痛狼狈，但它拆掉了早该翻新的危楼。',
      reversedMeaning: '真正的震荡或许被暂时压制了，但地基裂缝已经显现。继续打补丁掩盖问题，只会让后续修缮代价翻倍。',
      uprightDecision: '发生突变时优先保住核心安全与现金流，停止挽救已明显崩塌的幻想。',
      reversedDecision: '把那些“迟早会出事”的隐患提前摊在桌面上主动处理，掌控拆改节奏。',
      imagery: '炽烈闪电击中峭壁高塔顶部的金冠，火焰喷涌，两道人影自裂口坠落。'
    },
    {
      id: 17, num: 'XVII', zhName: '星星', enName: 'THE STAR', arcana: 'major', suit: null, element: '风',
      uprightKeywords: ['希望复苏', '内心疗愈', '澄明愿景', '真诚投入'],
      reversedKeywords: ['信心低谷', '期待落空', '自我消耗', '短暂迷茫'],
      uprightMeaning: '经历波动与清理之后，空气正逐渐变得清澈平静。虽然距离完全兑现尚需时间，但眼前已经出现了值得信赖的远方坐标。',
      reversedMeaning: '疲惫感让你暂时看不见微光，容易滑向悲观怀疑或盲目不切实际的幻想。别因为一时乌云就否定整片夜空。',
      uprightDecision: '放下紧绷的防备，朝着你内心最认同的长期愿景稳步恢复建设与投入。',
      reversedDecision: '先补足心理能量与具体的小成就感，把宏大期望缩回本周够得着的一件小事。',
      imagery: '赤足少女跪于水岸将双壶清水倾注池中与陆地，夜空一枚八芒主星与七颗小星照耀。'
    },
    {
      id: 18, num: 'XVIII', zhName: '月亮', enName: 'THE MOON', arcana: 'major', suit: null, element: '水',
      uprightKeywords: ['迷雾未散', '情绪起伏', '直觉不安', '真假难辨'],
      reversedKeywords: ['疑云初散', '看清错觉', '情绪平复', '走出恐惧'],
      uprightMeaning: '局势被模糊信息、猜测与潜意识焦虑笼罩，此时看到的轮廓未必是真实全貌。把恐惧当成预警信号，而不是已定事实。',
      reversedMeaning: '之前让你忐忑不安的误会、猜测或内心阴影正在慢慢退去。用理性把事实逐一亮在灯下，就能安心向前走。',
      uprightDecision: '绝不在情绪低迷或信息不全的夜晚做重大决断，先收集可验证的客观事实。',
      reversedDecision: '把最担心的坏场景写下来逐一核实，你会发现大多数焦虑并没有实际依据。',
      imagery: '幽光满月映照弯折小径，双塔矗立远方，犬与狼对月长吠，螯虾自深水爬出。'
    },
    {
      id: 19, num: 'XIX', zhName: '太阳', enName: 'THE SUN', arcana: 'major', suit: null, element: '火',
      uprightKeywords: ['明朗顺遂', '活力自信', '公开透明', '喜悦收获'],
      reversedKeywords: ['光芒打折', '短暂阴云', '过度乐观', '精力偏低'],
      uprightMeaning: '乌云彻底散开，事情朝着公开、坦荡、积极的方向推进。此刻不需要复杂心计，真诚展示你的热情与成果就是最佳策略。',
      reversedMeaning: '整体方向依然不差，但执行细节里可能出现延迟、小骄傲或透支体力的问题。稍作收敛与核查，光亮就会重新稳定下来。',
      uprightDecision: '放心推进并公开亮相，适合发布作品、坦诚表白、敲定合作或庆祝里程碑。',
      reversedDecision: '别被一时热闹冲昏头，复核排期与关键细节，留出喘息空间避免乐极生悲。',
      imagery: '灿烂日轮照耀石墙与向日葵，孩童张开双臂骑在白马上迎风前行。'
    },
    {
      id: 20, num: 'XX', zhName: '审判', enName: 'JUDGEMENT', arcana: 'major', suit: null, element: '火',
      uprightKeywords: ['关键唤醒', '总复盘', '第二次机会', '果断回应'],
      reversedKeywords: ['逃避自省', '沉溺自责', '错失召唤', '拖延决断'],
      uprightMeaning: '过往的积累与选择正在迎来一次清醒的总结算，同时也伴随一扇“重来并升级”的召唤之门。诚实面对自己，才能听清真正的呼唤。',
      reversedMeaning: '你或许仍在用旧错误反复审判自己，或因害怕承担责任而装作没听见需要改变的提醒。纠结本身也是一种耽搁。',
      uprightDecision: '认真复盘过往经验，接纳已完成的部分，果断回应真正召唤你的下一阶段。',
      reversedDecision: '停止无意义的自我苛责，区分“吸取教训”和“自我惩罚”，先把眼前的决定做出来。',
      imagery: '天使于云端吹响金号角，旗帜绘十字，下方众人自敞开石棺中仰望苏醒。'
    },
    {
      id: 21, num: 'XXI', zhName: '世界', enName: 'THE WORLD', arcana: 'major', suit: null, element: '土',
      uprightKeywords: ['圆满收官', '阶段达成', '完整整合', '迈向新章'],
      reversedKeywords: ['临门一脚', '收尾拖延', '缺乏闭环', '循环未完'],
      uprightMeaning: '一段漫长的旅程或重要课题正迎来完整的收束与整合。你已经把零散经验织成整体，值得停下来认可自己的成长与交付。',
      reversedMeaning: '距离真正结束只差最后一点收尾动作，或者你忽略了某个尚未补齐的细节，导致新阶段迟迟无法完全启动。',
      uprightDecision: '认真完成交付、归档与复盘仪式，带着成熟经验迈入更高一层的舞台。',
      reversedDecision: '列一张剩余收尾清单，集中精力打通最后 10% 的闭环，别急着半途跳去新坑。',
      imagery: '舞者身处绿叶月桂花环中央，双持短杖，四角翼兽见证圆满循环。'
    },

    // ================= 权杖 Wands (火, 22 - 35) =================
    {
      id: 22, num: 'ACE', zhName: '权杖首牌', enName: 'ACE OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['灵感火花', '强烈冲劲', '新项目萌芽', '创造势头'],
      reversedKeywords: ['起步受阻', '三分钟热度', '灵感搁浅', '动力不足'],
      uprightMeaning: '一簇极鲜明的新火苗刚刚点燃，带来久违的兴奋感与突破欲望。趁热将其落成第一稿或第一次尝试，势能最足。',
      reversedMeaning: '点子听起来很动人，却卡在精力不足、时机未熟或迟迟没有动手。没有现实通道承接的热情会迅速冷却。',
      uprightDecision: '抓住这股新鲜势头，24 小时内做成一个看得见的雏形或小测试。',
      reversedDecision: '先排查真正拖住起步的现实卡点，别在没精力时同时许诺太多新目标。',
      imagery: '云中伸出一只手紧握生出嫩叶的木杖，绿叶飘落于远山与河流之间。'
    },
    {
      id: 23, num: 'II', zhName: '权杖二', enName: 'TWO OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['远景规划', '格局放大', '权衡去留', '跨出舒适区'],
      reversedKeywords: ['畏惧未知', '规划空转', '视野受限', '错失窗口'],
      uprightMeaning: '你已经完成第一阶段积累，此刻站在城墙之上望向更广阔的版图。手握地球仪意味着你拥有不止一条可选之路。',
      reversedMeaning: '脑海里盘算了无数次远行，脚却依然牢牢钉在熟悉角落。过分追求零风险会让规划永远停留在纸面。',
      uprightDecision: '跳出眼前得失看未来一两年，对比安稳守成与向外拓展各自的真实天花板。',
      reversedDecision: '挑一个可逆的小实验先走出城门，别等到全部未知都被消除才肯行动。',
      imagery: '红袍领主立于城垛手托地球仪远眺海面，身后双权杖分立石墙两侧。'
    },
    {
      id: 24, num: 'III', zhName: '权杖三', enName: 'THREE OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['布局初显', '等待回响', '向外拓展', '视野开阔'],
      reversedKeywords: ['反馈延迟', '预期落差', '合作不顺', '布局过宽'],
      uprightMeaning: '前期播下的种子与派出的船只已经在航行中，视野正随进展不断拉宽。继续保持协作与远眺，回音即将陆续抵达。',
      reversedMeaning: '远方回应来得比预期慢，或者实际推进时暴露了先前忽略的供应链与沟通短板。此刻不宜盲目继续加码扩张。',
      uprightDecision: '稳住现有航向并拓展外部合作渠道，提前准备第二批承接资源。',
      reversedDecision: '核实卡顿环节在谁手里，收窄战线先修好已有航线再谈新市场。',
      imagery: '旅人背立崖边遥望金海上的三艘远航帆船，三支权杖稳插脚畔大地。'
    },
    {
      id: 25, num: 'IV', zhName: '权杖四', enName: 'FOUR OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['阶段稳固', '庆祝节点', '归属和谐', '顺利衔接'],
      reversedKeywords: ['暂失安稳', '衔接松动', '小有摩擦', '忽视庆功'],
      uprightMeaning: '眼前迎来了一个令人松一口气的里程碑，基础扎实、氛围融洽。这不仅是歇脚点，也为接下来的升级打好了结构。',
      reversedMeaning: '表面看似一切照常，内部却可能存在微小摩擦或衔接断档，导致难以真正安心。别急着跳过检查直接庆祝。',
      uprightDecision: '大方肯定这段阶段性成果，巩固核心团队或关系默契，再谋下一阶段。',
      reversedDecision: '先修补让你隐约觉得不踏实的沟通或基础细节，稳定后再往下推进。',
      imagery: '四根权杖撑起花环与彩带拱门，两位欢欣人物举花束从城堡前走来。'
    },
    {
      id: 26, num: 'V', zhName: '权杖五', enName: 'FIVE OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['观点碰撞', '良性竞争', '各自为战', '摩擦试炼'],
      reversedKeywords: ['回避冲突', '无谓争吵', '僵局退场', '内耗升级'],
      uprightMeaning: '多股力量正在同一块场地互相试探与较劲，场面热闹甚至略显杂乱。但只要有规则约束，碰撞往往能逼出更强的方案。',
      reversedMeaning: '冲突可能正演变为压抑在暗处的冷战，或陷入毫无建设性的情绪扯皮。继续参与这场消耗战并不会让你赢。',
      uprightDecision: '把分歧摊到统一规则下讨论，用清晰目标收拢各自为战的力气。',
      reversedDecision: '看清哪些争执只是意气之争，果断退出无效辩论，把精力留给真正重要的产出。',
      imagery: '五名青年各执权杖在空地上挥舞交错，动作激烈却并无明确敌意与流血。'
    },
    {
      id: 27, num: 'VI', zhName: '权杖六', enName: 'SIX OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['赢得认可', '凯旋突破', '公众好评', '士气高涨'],
      reversedKeywords: ['掌声延迟', '虚荣骄傲', '功劳落空', '信心受挫'],
      uprightMeaning: '你的努力正得到外界看得见的肯定与正向反馈，信心与影响力同步上升。这股士气非常适合用来巩固战果。',
      reversedMeaning: '你期待的认可可能迟到或被他人抢走，也可能因为过度在意外部掌声而动摇了原本稳定的判断。',
      uprightDecision: '趁势展示成果、推进评审或争取更好条件，同时记得回馈并肩协作的伙伴。',
      reversedDecision: '不以一次外部评价定输赢，把注意力拉回真实产出与可复用的实力积累。',
      imagery: '头戴桂冠的骑者骑乘白马归来，权杖高悬花环，人群簇拥欢呼随行。'
    },
    {
      id: 28, num: 'VII', zhName: '权杖七', enName: 'SEVEN OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['守住阵地', '占优抗压', '坚持立场', '以一敌众'],
      reversedKeywords: ['疲惫退让', '防线失守', '过度防卫', '孤立无援'],
      uprightMeaning: '你目前正站在相对有利的高地上，但四周仍有不少质疑、竞争或临时挑战不断涌来。守住核心原则，不必每招都慌忙反击。',
      reversedMeaning: '长期绷紧防线让你快耗尽耐力，或许开始怀疑是否还值得继续硬扛；又或是对外界所有善意提醒都拉满了敌意。',
      uprightDecision: '明确哪些核心阵地必须死守、哪些次要争议可以干脆放掉，集中精力稳住优势。',
      reversedDecision: '主动卸下不必要的防备，必要时请求增援或战略性撤出性价比极低的消耗战。',
      imagery: '山坡上的男子脚踩高低不一的靴子，双手握杖奋力抵御下方刺出的六根权杖。'
    },
    {
      id: 29, num: 'VIII', zhName: '权杖八', enName: 'EIGHT OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['迅速推进', '消息直达', '阻力消散', '趁势落地'],
      reversedKeywords: ['进度卡壳', '沟通错位', '急躁出错', '计划延期'],
      uprightMeaning: '此前拖延的障碍正在迅速清场，信息、回复与行动都会明显提速。保持反应敏捷，就能稳稳接住这波加速红利。',
      reversedMeaning: '看似急不可耐却迟迟落不了地，往往伴随漏看邮件、口头误会或急中出错。此刻越慌忙催促，反而越容易返工。',
      uprightDecision: '提前备齐材料与确认口径，抓住窗口期快速拍板与执行，别在细节里拖延。',
      reversedDecision: '给沟通留出二次确认环节，把关键步骤放慢一拍，核清日程与对方理解。',
      imagery: '八支生叶权杖整齐划一地斜飞越过开阔原野与河流，直指下方大地。'
    },
    {
      id: 30, num: 'IX', zhName: '权杖九', enName: 'NINE OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['负伤坚守', '最后关头', '高度警觉', '韧性耐力'],
      reversedKeywords: ['身心透支', '草木皆兵', '防线崩塌', '顽固死撑'],
      uprightMeaning: '你已经熬过了最激烈的几轮消耗，此刻离终点很近，疲惫感却也到了顶点。谨慎与经验让你不容易再踩老坑。',
      reversedMeaning: '过往的伤痕让你习惯性把所有新情况都当成威胁，既累坏了自己也挡住了帮手。硬撑不一定等于负责。',
      uprightDecision: '咬稳核心防线的同时把非关键消耗清零，只保留最省力的坚持方式走到收官。',
      reversedDecision: '正视身体与情绪发出的疲劳警报，先休息一夜再评估，别在透支状态里硬做决定。',
      imagery: '头缠绷带的战士紧握权杖警惕环顾，身后八支权杖排成整齐木栅屏障。'
    },
    {
      id: 31, num: 'X', zhName: '权杖十', enName: 'TEN OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['负重过载', '独揽责任', '逼近终点', '需要减负'],
      reversedKeywords: ['卸下重担', '不堪重负', '拒绝委派', '崩溃临界'],
      uprightMeaning: '你把太多本可以拆分、委派或延后的任务全都扛在了自己肩上，虽然离目的地已经不远，但视线已被重担挡住。',
      reversedMeaning: '要么你正在学习果断放下多余负担，要么过度包揽已经开始拖垮交付质量。继续硬接新任务是不明智的。',
      uprightDecision: '立刻盘点手里任务，能删的删、能交接的交接，保证核心目标看得清路。',
      reversedDecision: '坦诚向合作方说明真实负荷，重新协商截止期或分工，别等彻底垮掉才开口。',
      imagery: '一名男子低头弯腰抱起十根沉重权杖，艰难地朝不远处的城镇走去。'
    },
    {
      id: 32, num: 'PAGE', zhName: '权杖侍从', enName: 'PAGE OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['新鲜消息', '好奇探索', '热情学徒', '大胆试水'],
      reversedKeywords: ['消息延期', '急躁浮夸', '缺乏定性', '半途而废'],
      uprightMeaning: '一段充满活力的新想法、好消息或探索机会正叩响你的门。带着初学者轻盈的心态去试水，会收获意外惊喜。',
      reversedMeaning: '热情来得快去得也快，承诺很多却缺乏持续兑现的耐性，或是收到的消息还需要再等等实锤。',
      uprightDecision: '以低成本方式亲自试试水，多问多学，把新鲜灵光快速记录并转化为小实验。',
      reversedDecision: '先观察热情是否能持续过两周，别光凭一阵兴奋就把重资产投入进去。',
      imagery: '身穿蜥蜴纹长袍的青年立于荒漠中，双手持杖抬头端详枝头的嫩芽。'
    },
    {
      id: 33, num: 'KNIGHT', zhName: '权杖骑士', enName: 'KNIGHT OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['果敢冲锋', '热忱行动', '直奔目标', '无畏尝试'],
      reversedKeywords: ['鲁莽急躁', '冲动翻车', '忽冷忽热', '缺乏收尾'],
      uprightMeaning: '这股能量极具穿透力与爆发力，适合打破停滞、抢占先机。只要大方向已确认，干脆行动往往比犹豫更有效。',
      reversedMeaning: '行动力很强却缺乏刹车与复核，容易因急于求成惹出烂摊子，或者热度一过就把项目丢在半路。',
      uprightDecision: '趁势冲出关键第一步，用快速节奏拿下突破口，同时给自己配一个冷静的复核机制。',
      reversedDecision: '重大决定强行冷却 24 小时，确认你准备好了后续擦屁股的耐心再上场。',
      imagery: '金发骑士策马扬蹄疾驰荒原，红羽随风飞扬，战袍上绘满火蜥蜴纹饰。'
    },
    {
      id: 34, num: 'QUEEN', zhName: '权杖王后', enName: 'QUEEN OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['自信魅力', '独立主导', '温暖果断', '掌控气场'],
      reversedKeywords: ['焦躁易怒', '占有控制', '魅力内耗', '嫉妒比较'],
      uprightMeaning: '她拥有既炽热又稳当的生命力，既能激发他人热情，又能清醒守住自己的主体性。此刻相信自己的品味与号召力。',
      reversedMeaning: '当自信转为急躁或与他人暗暗攀比时，温暖就会变成灼人压迫感。别把注意力消耗在证明自己比谁更强上。',
      uprightDecision: '大方站在台前主导沟通与推进，用真诚和明确态度带动周围资源配合。',
      reversedDecision: '先收拢对外比较的心思，把焦点放回自己真正擅长的核心领域与稳定节奏。',
      imagery: '向日葵围绕宝座的王后一手执杖一手持葵花，脚前静坐一只神态警觉的黑猫。'
    },
    {
      id: 35, num: 'KING', zhName: '权杖国王', enName: 'KING OF WANDS', arcana: 'minor', suit: 'wands', element: '火',
      uprightKeywords: ['远见领导', '果断拍板', '格局担当', '创业魄力'],
      reversedKeywords: ['专断冲动', '急功近利', '脾气暴躁', '忽视细节'],
      uprightMeaning: '成熟的愿景加上敢于承担后果的执行魄力，能把复杂局面凝聚到一条主线上。此刻适合站高一级看全局并拍板。',
      reversedMeaning: '过于相信自己的直觉而听不进不同声音，或者对团队与自己的节奏要求过于急迫，容易引发无谓反弹。',
      uprightDecision: '用清晰愿景统合资源并承担关键决策责任，同时留出专人替你看管细节落地。',
      reversedDecision: '拍板前刻意听一条反面意见，放慢语气与节奏，别把权威感误当成正确性。',
      imagery: '身披火红披风的国王端坐雕狮王座，手持发芽权杖，目光笃定望向远方。'
    },

    // ================= 圣杯 Cups (水, 36 - 49) =================
    {
      id: 36, num: 'ACE', zhName: '圣杯首牌', enName: 'ACE OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['情感涌现', '善意新始', '灵感丰沛', '心门打开'],
      reversedKeywords: ['情绪阻塞', '失望封闭', '情感外耗', '空虚疲惫'],
      uprightMeaning: '一股清澈温暖的新感受正缓缓满溢，无论关系、创作还是生活状态，都迎来了一段适合打开心扉的新开端。',
      reversedMeaning: '内心感受被压抑或刚刚经历落空，暂时难以自然信任与投入。此刻先别强迫自己大度迎合，允许情绪慢一点流动。',
      uprightDecision: '顺着真诚的善意与共鸣迈出一步，主动表达感谢、关心或开启新连接。',
      reversedDecision: '先给自己补足安全感与情绪出口，在重新感到充沛之前别勉强做出情感承诺。',
      imagery: '云中伸手托举五道水流溢出的金杯，白鸽衔圣饼飞入杯口，下方莲花盛开。'
    },
    {
      id: 37, num: 'II', zhName: '圣杯二', enName: 'TWO OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['平等契合', '双向奔赴', '合作默契', '真诚和解'],
      reversedKeywords: ['期待错位', '沟通失衡', '关系冷却', '表面迎合'],
      uprightMeaning: '双方正站在彼此尊重与平等的位置上，建立起顺畅的信任与默契。这是非常适合结盟、谈心或修复关系的信号。',
      reversedMeaning: '投入比例或情感温度出现微妙失衡，一方在尽力维持，另一方却在后退或回避关键对话。',
      uprightDecision: '趁信任基础良好，主动敲定合作分工或把真实想法坦诚说开。',
      reversedDecision: '先核实对方到底想要什么，别靠单方面加倍付出填补不对等的缺口。',
      imagery: '男女相对举杯交换心意，杯上悬着双蛇杖与有翼狮头徽记，背景绿丘宁静。'
    },
    {
      id: 38, num: 'III', zhName: '圣杯三', enName: 'THREE OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['欢聚共享', '团队协作', '友情支持', '轻松庆贺'],
      reversedKeywords: ['社交过载', '流言八卦', '界线模糊', '局外人感'],
      uprightMeaning: '喜悦在分享中被成倍放大，友善的圈子、伙伴或社群此刻能给你最实在的情绪托举与合作灵感。',
      reversedMeaning: '过度沉溺热闹反而让你忽略正事，或者小圈子里开始滋生误解、比较与不该有的第三重噪音。',
      uprightDecision: '多借力靠谱的朋友与团队协作，把压力放到集体讨论里会轻松很多。',
      reversedDecision: '适度收敛无效聚会，远离爱传是非的场合，把时间留给少数真正舒服的人。',
      imagery: '三位身着各色长袍的女子围圈高举金杯共舞庆贺，脚边散落丰收蔬果。'
    },
    {
      id: 39, num: 'IV', zhName: '圣杯四', enName: 'FOUR OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['倦怠疏离', '内心盘点', '提不起劲', '忽略新机'],
      reversedKeywords: ['重新抬头', '走出沉闷', '觉察机会', '重燃兴趣'],
      uprightMeaning: '面对眼前已知的选择，你感到乏味甚至有些提不起精神，容易忽略云端悄悄递过来的第四只新杯子。',
      reversedMeaning: '沉闷感开始松动，你正逐渐从向内退缩的状态中走出来，重新愿意留意身边的新机会与新视角。',
      uprightDecision: '别急着用麻木推开所有邀约，先问清自己到底是累了需要休息，还是被惯性蒙住了眼。',
      reversedDecision: '顺着刚回暖的一点好奇心去做一次小接触，不必强求立刻恢复满格热情。',
      imagery: '青年双臂抱胸靠树凝视地上三只金杯，云中一只手另递出第四只圣杯。'
    },
    {
      id: 40, num: 'V', zhName: '圣杯五', enName: 'FIVE OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['失落遗憾', '聚焦损失', '情绪哀伤', '尚有余地'],
      reversedKeywords: ['接纳现实', '走出遗憾', '转望留存', '逐步释怀'],
      uprightMeaning: '打翻的酒液确实令人心疼，失落完全正当；但如果你只盯着脚下那三只空杯，就会错过身后依然完好立着的两只。',
      reversedMeaning: '最沉重的情绪波峰正在退去，你开始能更平静地清算损失并看见手里仍然握着的筹码与支持。',
      uprightDecision: '允许自己难过一小会，然后把视线转回“目前还剩下的那 40% 资源是什么”。',
      reversedDecision: '正式给这次遗憾画上句号，把仍可用的关系与经验收拾出来重新出发。',
      imagery: '黑袍人低头望向倾倒的三只圣杯，身后尚有两只杯子直立，远方石桥通向城堡。'
    },
    {
      id: 41, num: 'VI', zhName: '圣杯六', enName: 'SIX OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['温暖怀旧', '旧友重逢', '纯粹善意', '回归初心'],
      reversedKeywords: ['沉溺过去', '滤镜过重', '拒绝成长', '旧账重提'],
      uprightMeaning: '过往的善意、老朋友或初心记忆正为你带来久违的安心感。有时候最好的解药，是回到最简单直接的初心。',
      reversedMeaning: '美化过去会让你对当下变得苛刻，或被旧关系模式拖住脚步，忘记了今天的人与事已经长大变样。',
      uprightDecision: '适合联系值得信赖的老友、回访熟悉资源，或重温当初做这件事的简单初衷。',
      reversedDecision: '把回忆放在温存处，决策必须依据今天的真实条件而不是昨天的滤镜。',
      imagery: '庭院里兄长将盛满白花的圣杯递给年幼妹妹，石道与红瓦屋顶洋溢柔和暖意。'
    },
    {
      id: 42, num: 'VII', zhName: '圣杯七', enName: 'SEVEN OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['选择繁多', '幻想迷人', '边界模糊', '需要筛选'],
      reversedKeywords: ['清醒落地', '幻象褪去', '果断删减', '面对现实'],
      uprightMeaning: '眼前似乎摆着很多诱人选项，但其中夹杂了不少华而不实的想象与未核实的承诺。看得越多，越需要把脚步落回现实。',
      reversedMeaning: '滤镜正在剥落，你开始看清哪些只是漂亮的泡影，哪些才是真正摸得着、付得起代价的选项。',
      uprightDecision: '暂时停止继续找新选项，先为现有选择逐一核查成本、落地门槛与真实回报。',
      reversedDecision: '趁头脑清醒果断划掉虚幻选项，只保留 1–2 个能立即验证的现实路径。',
      imagery: '黑影立于云雾前凝望七只浮空圣杯，杯中分别现出城堡、珠宝、桂冠、蛇与幽影。'
    },
    {
      id: 43, num: 'VIII', zhName: '圣杯八', enName: 'EIGHT OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['主动告别', '寻求更深层', '放下已得', '踏上远行'],
      reversedKeywords: ['进退两难', '徘徊不前', '害怕离开', '空虚留恋'],
      uprightMeaning: '虽然眼前拥有的一切并非一无是处，但内心清楚它已经无法再滋养你。有意识地转身离开，是为了寻找更真实的归处。',
      reversedMeaning: '你反复在“再凑合一下”和“干脆离开”之间拉扯，既无法真正满足，又鼓不起勇气切断习惯带来的安全感。',
      uprightDecision: '承认某件事已经给不了你想要的意义，冷静安排退出并转向更契合的方向。',
      reversedDecision: '给自己设一个明确的观察期限，届时若核心缺失仍未改善，就果断转身。',
      imagery: '红袍旅人拄杖趁月色背离整齐堆叠的八只圣杯，独自迈向远方幽暗山谷。'
    },
    {
      id: 44, num: 'IX', zhName: '圣杯九', enName: 'NINE OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['心愿达成', '自我满足', '丰足安心', '享受当下'],
      reversedKeywords: ['略有缺口', '过度纵容', '外强中干', '贪心不知足'],
      uprightMeaning: '俗称“愿望牌”，当下的阶段性收获相当体面，身心处于比较充实愉悦的状态。允许自己大方享受已经挣来的成果。',
      reversedMeaning: '物质或表面条件看起来都齐全，心底却总觉得少了点真正贴心的东西，或者不小心陷入过度放纵与虚浮满足。',
      uprightDecision: '稳稳收下这份成果并好好犒劳自己，维持当下顺畅的节奏与信心。',
      reversedDecision: '分辨清楚“真正想要”与“想要别人觉得你过得好”，补上内心空缺的那一块。',
      imagery: '神态笃定的男子双臂抱胸坐在木凳上，身后弧形桌台整整齐齐排列九只金杯。'
    },
    {
      id: 45, num: 'X', zhName: '圣杯十', enName: 'TEN OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['圆满和睦', '长期归属', '情绪安顿', '共享幸福'],
      reversedKeywords: ['表里不一', '预期落差', '家庭摩擦', '沟通断层'],
      uprightMeaning: '这是一幅踏实温暖的长远图景——关系中的信任、团队里的归属或生活里的安定感，正在形成彼此滋养的正循环。',
      reversedMeaning: '理想中的和谐画面与日常琐碎摩擦产生了落差，如果只顾维护“看起来很好”的假象，小委屈会慢慢堆积。',
      uprightDecision: '把长期归属感与情感健康放在决策首位，优先选择能彼此安顿的方案。',
      reversedDecision: '别怕打破表面客气，把日常里反复摩擦的现实小事坦诚聊透并重新对齐。',
      imagery: '彩虹横跨天空托起十只圣杯，夫妻相拥望向远方家园，两名孩童在草地嬉戏。'
    },
    {
      id: 46, num: 'PAGE', zhName: '圣杯侍从', enName: 'PAGE OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['温柔讯息', '敏感直觉', '创意萌动', '真诚邀约'],
      reversedKeywords: ['玻璃心敏感', '情绪化逃避', '不切实际', '表意含混'],
      uprightMeaning: '一段带有一点羞涩与善意的消息、道歉、灵感或情感信号正在靠近。保持温和好奇，它会打开意想不到的共鸣。',
      reversedMeaning: '情绪容易被细微言行牵动而过度解读，或者用幻想与拖延回避本该直说的真实需求。',
      uprightDecision: '留意那些微小的直觉与善意反馈，用温和且不施压的方式表达你的想法。',
      reversedDecision: '分清客观事实与脑补情绪，别把别人的忙或沉默自动翻译成拒绝。',
      imagery: '蓝袍少年伫立海边手举金杯，一条小鱼从杯中探头与他对望。'
    },
    {
      id: 47, num: 'KNIGHT', zhName: '圣杯骑士', enName: 'KNIGHT OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['浪漫奔赴', '体贴邀约', '追随内心', '优雅表达'],
      reversedKeywords: ['多情摇摆', '过度美化', '空头承诺', '情绪逃避'],
      uprightMeaning: '行动由真诚感受与审美理想驱动，带着温和、礼貌与打动人心的诚意而来。非常适合表达心意或推动创意合作。',
      reversedMeaning: '言辞动人却缺乏落地兑现，或者情绪波动极快，在热恋般投入与突然失联之间来回切换。',
      uprightDecision: '真诚表达你的重视与创意愿景，但同时给承诺配上明确的时间和动作。',
      reversedDecision: '看人看事重行动不重滤镜，观察对方在平淡日常里是否依然可靠。',
      imagery: '头盔带翼的骑士缓步控马沿小溪前行，双手稳稳托举一只金色圣杯。'
    },
    {
      id: 48, num: 'QUEEN', zhName: '圣杯王后', enName: 'QUEEN OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['深厚共情', '温柔沉稳', '敏锐洞察', '自我安顿'],
      reversedKeywords: ['情绪泛滥', '边界失守', '过度迎合', '暗自委屈'],
      uprightMeaning: '她拥有极深的情绪容器与洞察力，既能温和倾听他人，也懂得守住自己的内心清明。信任你对人和氛围的细微感知。',
      reversedMeaning: '同理心太强而忘了画边界，结果把别人的焦虑和问题全背到自己身上，消耗到身心疲倦。',
      uprightDecision: '以沉稳共情的方式化解紧绷局势，在照顾他人之前先确认自己的真实感受。',
      reversedDecision: '学会区分“理解对方的情绪”和“替对方的情绪负责”，适时抽身保持清醒。',
      imagery: '海边石座上的王后双手捧视雕饰繁复的封闭圣杯，衣摆轻浸潮水边缘。'
    },
    {
      id: 49, num: 'KING', zhName: '圣杯国王', enName: 'KING OF CUPS', arcana: 'minor', suit: 'cups', element: '水',
      uprightKeywords: ['情绪稳健', '宽厚平衡', '冷静包容', '成熟驾驭'],
      reversedKeywords: ['冷漠压抑', '情绪操纵', '暗流涌动', '优柔失稳'],
      uprightMeaning: '哪怕身处汹涌海面，他仍能保持水面上的沉着与公正。真正的高级理性，是理解情绪而不被情绪掀翻。',
      reversedMeaning: '表面不动声色，内里却压抑着强烈不满或算计，导致沟通变得晦暗难猜，甚至以冷处理来掌控局面。',
      uprightDecision: '先稳住情绪基本盘，以宽厚、节制且有原则的态度协调复杂的人际与利益。',
      reversedDecision: '停止闷声冷战或口是心非，把真实底线和情绪用平和直白的话说出来。',
      imagery: '蓝袍国王坐于波涛之上的石座，右手稳握金杯，左手执短杖，颈悬鱼形坠饰。'
    },

    // ================= 宝剑 Swords (风, 50 - 63) =================
    {
      id: 50, num: 'ACE', zhName: '宝剑首牌', enName: 'ACE OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['一针见血', '思维突破', '真相清晰', '果断斩断'],
      reversedKeywords: ['思路混乱', '言辞伤人', '误判事实', '犹豫难断'],
      uprightMeaning: '一把利剑劈开此前的含糊与拖泥带水，带来锐利的清晰度。抓住这个关键洞察，事情的本质其实比你想得简单得多。',
      reversedMeaning: '思路被过量信息或情绪打结，容易说出过度尖锐却无助于解决的话，或在关键事实尚未核清时匆忙挥剑。',
      uprightDecision: '立刻写下一句最核心的事实结论，果断砍掉多余假设并按清醒判断行动。',
      reversedDecision: '暂缓争辩与发消息，先核对原始事实并梳理逻辑，等脑子降温后再表态。',
      imagery: '云中伸手紧握竖立宝剑，剑尖穿透一顶挂有棕榈与橄榄枝的金冠。'
    },
    {
      id: 51, num: 'II', zhName: '宝剑二', enName: 'TWO OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['僵持平衡', '暂时回避', '两难权衡', '信息封闭'],
      reversedKeywords: ['打破僵局', '被迫抉择', '情绪溢出', '信息松动'],
      uprightMeaning: '你正刻意蒙住眼睛维持一种脆弱的平衡，怕一做决定就打破现有安宁。暂缓冲突可以，但久拖不决本身也在消耗筹码。',
      reversedMeaning: '蒙在眼前的布条正在滑落，先前回避的矛盾或新信息让你再也无法继续装作看不见，被迫必须面对选项。',
      uprightDecision: '列出回避决定正在产生的真实代价，主动摘下眼罩去补充缺失的那条关键信息。',
      reversedDecision: '接纳僵局已经打破的事实，与其等局面逼着你选，不如趁现在主动掌握节奏。',
      imagery: '蒙眼女子静坐海边石凳，双手交叉各持一剑护在胸前，新月映照暗礁水面。'
    },
    {
      id: 52, num: 'III', zhName: '宝剑三', enName: 'THREE OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['刺痛真相', '失望伤心', '必要割舍', '情绪释放'],
      reversedKeywords: ['伤口愈合', '逐渐释怀', '压抑痛感', '反复咀嚼'],
      uprightMeaning: '残酷却清晰的事实带来了尖锐的失落感。不必急着强颜欢笑，把那股刺痛正视并释放出来，反而是彻底清醒的开始。',
      reversedMeaning: '最锋利的疼痛正在慢慢变钝，开始允许伤口结痂；但也需警惕把未说完的委屈硬咽回去，导致日后隐隐作痛。',
      uprightDecision: '承认现实与期待的落差，停止替不合适的关系或局面找借口，先照顾情绪恢复。',
      reversedDecision: '把注意力从“为什么伤到我”转向“接下来如何避免重演”，稳步修补边界。',
      imagery: '厚重乌云下雨水倾泻，三把锋利宝剑斜向刺穿一颗悬空的红色心脏。'
    },
    {
      id: 53, num: 'IV', zhName: '宝剑四', enName: 'FOUR OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['休养生息', '主动停机', '战略留白', '重整思绪'],
      reversedKeywords: ['被迫返场', '精力耗尽', '静不下心', '即将复苏'],
      uprightMeaning: '头脑和神经都已经连续运转太久，此刻最聪明的动作恰恰是彻底休息。把决策先放进冷却期，醒来后局面自会清晰。',
      reversedMeaning: '身体需要歇息，思绪却依然在高速空转；或者休息得差不多了，正准备带着更清明的头脑重新回到场内。',
      uprightDecision: '果断推迟非紧急事务，关掉噪音真正休息一两天，让大脑完成后台整理。',
      reversedDecision: '若仍感到躁动焦虑，先用睡眠和低刺激活动强制降温，再安排轻缓复工。',
      imagery: '骑士雕像双手合十仰卧于教堂石棺之上，墙上悬三把宝剑，棺侧横放一把。'
    },
    {
      id: 54, num: 'V', zhName: '宝剑五', enName: 'FIVE OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['惨胜损耗', '争输赢误区', '敌意摩擦', '不值当冲突'],
      reversedKeywords: ['止损和解', '悔意反思', '翻篇离开', '放下执念'],
      uprightMeaning: '哪怕你在这场争执里占尽了嘴上便宜，赢得的也只是满地散落的剑和彻底破损的信任。问问自己，这胜负到底值不值。',
      reversedMeaning: '双方都已厌倦无谓消耗，正是放下锋芒、各自退后一步止损的窗口。强求谁先低头只会延长僵持。',
      uprightDecision: '分清“赢得辩论”和“解决问题”，果断退让无关面子的小胜以保住大局。',
      reversedDecision: '主动停战或体面离场，把经验留下来，把怨气和翻旧账彻底留在身后。',
      imagery: '男子冷笑怀抱三柄宝剑望向远方黯然退去的两人，沙地另弃两把长剑。'
    },
    {
      id: 55, num: 'VI', zhName: '宝剑六', enName: 'SIX OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['渡向平静', '带伤前行', '阶段过渡', '逐步好转'],
      reversedKeywords: ['难以抽身', '行李过重', '过渡延误', '困于旧岸'],
      uprightMeaning: '虽然船上还带着几分沉重回忆，但水势已经从右岸的汹涌转向左岸的平缓。此刻正在经历一段安静而确定的好转过渡。',
      reversedMeaning: '心里明明知道该离开了，脚下却还拽着旧习惯、旧情绪或未决事务不放，导致一直停留在晃荡的水面中央。',
      uprightDecision: '接受眼下是过渡期，稳步离开高耗环境，不求一步到位，先驶向更安静的水域。',
      reversedDecision: '梳理究竟哪件事卡住了搬迁或切换，先处理那一件，减轻船舱负荷再走。',
      imagery: '船夫撑篙载着母子驶离波涛翻涌的近岸，前方水域宁静，船头插六把宝剑。'
    },
    {
      id: 56, num: 'VII', zhName: '宝剑七', enName: 'SEVEN OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['巧取策略', '独自行动', '隐蔽风险', '留有后手'],
      reversedKeywords: ['真相败露', '放下侥幸', '面对问题', '良心回归'],
      uprightMeaning: '这提示局势里存在“绕道而行”或信息不对称的成分——可能是巧妙的非常规策略，也可能是某人未把全部底牌摊在桌上。',
      reversedMeaning: '原本靠侥幸或瞒报维持的平衡开始松动，继续走捷径风险陡增。此刻坦诚面对往往比继续遮掩代价小得多。',
      uprightDecision: '别把所有筹码完全暴露给未验证的对手；若是自己想走捷径，先评估被发现的后果。',
      reversedDecision: '立刻停掉自欺欺人的瞒报或绕路做法，把隐患坦白补救，恢复可靠信用。',
      imagery: '男子蹑手蹑脚怀抱五把剑悄悄离开军营，回头张望身后尚插在地上的两剑。'
    },
    {
      id: 57, num: 'VIII', zhName: '宝剑八', enName: 'EIGHT OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['自我设限', '进退失据', '思维牢笼', '焦虑放大'],
      reversedKeywords: ['松绑解困', '重获视角', '走出无助', '自我赋权'],
      uprightMeaning: '你此刻感到动弹不得，但真正的枷锁往往更多来自恐惧假设而非真实高墙。周围留有空隙，双脚也并未被真正锁死。',
      reversedMeaning: '你开始意识到事情没有脑海里描绘得那么绝望，哪怕只能挪开一点点眼罩，也能立即重新看见可走出去的小路。',
      uprightDecision: '逐条检查“我绝对不能……”的念头，把想象出来的灾难和真正硬性的限制分开。',
      reversedDecision: '先做一个极小的松绑动作（发一封求助消息、拒绝一个不合理要求），打破无力感。',
      imagery: '蒙眼束臂的白衣女子被八把宝剑松散围在泥沼中，身旁空地隐约有通路向外延伸。'
    },
    {
      id: 58, num: 'IX', zhName: '宝剑九', enName: 'NINE OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['深夜焦虑', '过度担忧', '思绪反刍', '内疚煎熬'],
      reversedKeywords: ['黎明将近', '焦虑回落', '寻求倾诉', '噩梦转醒'],
      uprightMeaning: '凌晨三点的脑海总是会把现实风险放大十倍。眼下最折磨你的往往不是已经发生的打击，而是不停循环的灾变演练。',
      reversedMeaning: '长久积压的紧绷情绪正迎来出口，只要愿意把担忧说出口或写下来，你会发现黑暗里的影子正逐渐缩回真实大小。',
      uprightDecision: '绝不在熬夜或极端焦虑时下结论；把最担心的事白纸黑字列出并配上应对预案。',
      reversedDecision: '主动找信任的人或专业支持聊一次，把藏在心里的压力放回日光下处理。',
      imagery: '黑夜中床榻上的人坐起双手捂面痛哭，身后暗墙整齐悬列九把锋利长剑。'
    },
    {
      id: 59, num: 'X', zhName: '宝剑十', enName: 'TEN OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['彻底落底', '惨痛终结', '不再恶化', '绝处逢生'],
      reversedKeywords: ['缓慢复原', '抗拒接受', '劫后余生', '重新起身'],
      uprightMeaning: '糟糕的事态已经跌到了物理谷底，痛苦确实彻底，但好消息是它再也无法变得更糟。天边那一缕微光已然出现。',
      reversedMeaning: '虽然伤痛余波仍在，但最危险的关口已经跨过，你正在一步步拔掉旧伤并准备起身；切忌在已死局面上继续恋战。',
      uprightDecision: '干脆承认旧局彻底失守，停止加码挽救，把止损后的残余精力留给日出后的重启。',
      reversedDecision: '给自己充足的复原期，一次只恢复一项基本生活与工作秩序，稳稳翻篇。',
      imagery: '俯卧大地的人脊背插满十把宝剑，漆黑夜幕下地平线正透出明亮金色晨光。'
    },
    {
      id: 60, num: 'PAGE', zhName: '宝剑侍从', enName: 'PAGE OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['敏锐警觉', '好奇搜集', '直率提问', '风向变化'],
      reversedKeywords: ['口快伤人', '谣言误判', '浮躁窥探', '只说不做'],
      uprightMeaning: '此刻需要保持眼睛睁大、耳目灵敏，快速收集事实与核查细节。带着坦率好奇发问，能帮你提前嗅到变化。',
      reversedMeaning: '信息还没查证清楚就急着下定论或四处传话，或者锋芒过露引发了不必要的防备与争口舌。',
      uprightDecision: '先做好尽调、提问与事实核验，把模糊说法全部翻译成具体数据和条款。',
      reversedDecision: '管住先入为主的猜测与冲动回怼，把“听说”一律当作待核查项处理。',
      imagery: '青年双手握剑立于风吹草动的山丘，侧头警觉眺望远方急速飘移的云层。'
    },
    {
      id: 61, num: 'KNIGHT', zhName: '宝剑骑士', enName: 'KNIGHT OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['锐利突进', '果断直奔', '逻辑锋芒', '快刀斩乱麻'],
      reversedKeywords: ['莽撞失控', '言语刻薄', '忽略后果', '风急方向偏'],
      uprightMeaning: '思维与行动同时拉到最高速度，非常适合迅速切入重点、直陈利害与突破拖延。注意别让冲势甩掉同行的人。',
      reversedMeaning: '速度压倒了判断，容易因为急于反击或证明自己正确而说出无法挽回的话，或者只管往前冲却没看路标。',
      uprightDecision: '思路已彻明时立刻直击核心问题推进，减少无意义的客套绕弯。',
      reversedDecision: '发重要邮件、做激烈反馈前强制等待半小时，删掉情绪刺人的形容词只留事实。',
      imagery: '骑士挥剑伏鞍全速策马迎风飞驰，背后树木被狂风吹得大幅倾斜。'
    },
    {
      id: 62, num: 'QUEEN', zhName: '宝剑王后', enName: 'QUEEN OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['清醒独立', '客观明辨', '边界锋利', '言简意赅'],
      reversedKeywords: ['冷酷苛刻', '防备过深', '情绪割裂', '怨怼挑剔'],
      uprightMeaning: '她经历过风暴却没有被苦涩淹没，反而练就了一双能一眼看穿借口与虚伪的慧眼。此刻最需要冷静、坦诚与边界。',
      reversedMeaning: '过度的理性保护罩容易变得刻薄与难以接近，或者因旧伤未愈而在判断中混入了暗戳戳的偏见与敌意。',
      uprightDecision: '剥离情绪滤镜直说真实条件与底线，拒绝含糊承诺，用简洁语言把事定清。',
      reversedDecision: '在坚持原则的同时留出基本温度，检查自己是在保护边界还是在惩罚对方。',
      imagery: '云端石座上的王后左手前伸示意明辨，右手笔直举剑，神情冷峻澄明。'
    },
    {
      id: 63, num: 'KING', zhName: '宝剑国王', enName: 'KING OF SWORDS', arcana: 'minor', suit: 'swords', element: '风',
      uprightKeywords: ['权威判断', '严密逻辑', '公正裁断', '专业把关'],
      reversedKeywords: ['冷硬武断', '操控辩术', '僵化原则', '滥用理性'],
      uprightMeaning: '这是最适合依据专业标准、法律框架与严密逻辑做最终裁决的时刻。情绪退场，客观事实与长期规则上场。',
      reversedMeaning: '理性被用来包装私心或冰冷打压，或者死守僵硬逻辑而完全无视人的实际处境，导致方案虽“对”却走不通。',
      uprightDecision: '遵循专业规范与客观证据拍板；遇到复杂合同或技术分歧可咨询专业人士。',
      reversedDecision: '审视决策是否忽略了人情成本与实际执行阻力，别拿“我讲道理”当作全部理由。',
      imagery: '蓝袍国王正坐高背石座，右手斜持直剑，目光直视前方，神态肃穆冷静。'
    },

    // ================= 星币 Pentacles (土, 64 - 77) =================
    {
      id: 64, num: 'ACE', zhName: '星币首牌', enName: 'ACE OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['务实机会', '财务新始', '扎实起步', '长期价值'],
      reversedKeywords: ['机会流失', '预算吃紧', '基础不牢', '延迟到账'],
      uprightMeaning: '一个摸得着、可沉淀的现实机会正在出现，可能关乎工作、收入、健康或重要资产。从小而稳的基石开始打磨最划算。',
      reversedMeaning: '看似诱人的现实收益暂时还无法稳稳落袋，或者投入前没有把现金流、成本与长期维护算清楚。',
      uprightDecision: '稳稳接住这份务实机会，立刻落成书面计划、预算表与第一步可执行动作。',
      reversedDecision: '别被画大饼冲昏头，重新核实真实成本与到账周期，守住手里现有现金流。',
      imagery: '云中伸手平托一枚璀璨五芒金币，下方百合花园小径穿过拱门望向远山。'
    },
    {
      id: 65, num: 'II', zhName: '星币二', enName: 'TWO OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['灵活周转', '多线平衡', '动态调整', '兼顾轻重'],
      reversedKeywords: ['顾此失彼', '节奏失衡', '资金吃紧', '手忙脚乱'],
      uprightMeaning: '你正同时在几件现实事务之间腾挪调配，虽然忙碌却依然保持着不错的节奏感与弹性。秘诀在于随时按轻重微调。',
      reversedMeaning: '手里抛起的盘子已经太多，一旦再来一点意外波动就会掉地上。硬撑平衡只会让所有事情一起失水准。',
      uprightDecision: '保持弹性排期与备用缓冲，优先确保现金流和精力在高峰期不断档。',
      reversedDecision: '立刻减掉最不紧要的一条支线，重新排序优先级，别再试图同时兼顾全部。',
      imagery: '戴高帽男子在起伏海浪前单足起舞，双手借无限丝带轮流平衡两枚星币。'
    },
    {
      id: 66, num: 'III', zhName: '星币三', enName: 'THREE OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['专业协作', '打磨工艺', '分工清晰', '早期认可'],
      reversedKeywords: ['协作脱节', '标准不一', '闭门造车', '敷衍潦草'],
      uprightMeaning: '扎实的成果正来自专业互补与认真打磨细节。与靠谱的人一起把图纸逐项落地，会让项目水准明显跃升。',
      reversedMeaning: '团队各说各话、标准没对齐，或者有人不愿听专业意见只想草率交差，导致返工成本不断上升。',
      uprightDecision: '明确分工与验收标准，主动采纳有经验伙伴的专业建议，稳扎稳打推进。',
      reversedDecision: '立刻停下来拉齐需求图纸与质量底线，宁可先统一标准也别继续埋头返工。',
      imagery: '教堂石拱下石匠手持工具聆听僧侣与设计师核对图纸，拱顶镶嵌三枚星币。'
    },
    {
      id: 67, num: 'IV', zhName: '星币四', enName: 'FOUR OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['守成积攒', '严控风险', '紧抓安全', '缺乏流动'],
      reversedKeywords: ['适度松手', '过度吝啬', '财务焦虑', '被迫支出'],
      uprightMeaning: '你正非常小心地守住现有资产、位置与安全感，这种克制确实能防风险，但抓得太紧也容易让新鲜机会流不进来。',
      reversedMeaning: '要么你开始放下对安全感的死守，愿意合理配置资源；要么因盲目吝啬或恐慌而错过本该果断支付的必要投资。',
      uprightDecision: '先评估当前是在“理性守底线”还是“因恐惧而不敢流动”，保留合理安全垫即可。',
      reversedDecision: '把预算分成“绝对储蓄”与“可流动成长金”，让该流通的资源重新转起来。',
      imagery: '戴冠男子端坐城外，头顶、怀中与双脚紧紧抱住并踩牢四枚星币。'
    },
    {
      id: 68, num: 'V', zhName: '星币五', enName: 'FIVE OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['资源匮乏', '冷清受挫', '孤立焦虑', '忽略援助'],
      reversedKeywords: ['低谷回暖', '寻得支援', '困境松动', '重拾信心'],
      uprightMeaning: '眼前难免有手头吃紧、身体疲乏或被冷落的感觉。但风雪中的教堂彩窗就在身旁——很多时候援助其实离你比想象中近。',
      reversedMeaning: '最难熬的寒冬阶段正在松动，资源、善意或解决方案开始慢慢渗入。别再独自硬扛，允许自己伸手接住帮助。',
      uprightDecision: '立刻缩减非必要开支并坦然寻求可靠支持，别因面子假装一切宽裕。',
      reversedDecision: '梳理正在回暖的细微渠道，先稳住最核心的生存与健康基本盘再逐步扩张。',
      imagery: '雪夜中衣衫单薄的两人拄拐蹒跚经过彩窗透亮的五枚星币教堂外墙。'
    },
    {
      id: 69, num: 'VI', zhName: '星币六', enName: 'SIX OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['合理分配', '慷慨互助', '资源流动', '权责对等'],
      reversedKeywords: ['施舍失衡', '欠下人情', '回报不对等', '条件苛刻'],
      uprightMeaning: '资源、帮助与善意正沿着公平的尺度流动，既有人适时伸出援手，也讲究可持续的平衡与尊重。',
      reversedMeaning: '看似慷慨的给予背后可能附带着隐形控制或失衡的期待，或者你一直处于付出远多于回报的消耗位置。',
      uprightDecision: '按清晰规则谈报酬、互助与分成，既敢于合理索取，也乐于在余力内助人。',
      reversedDecision: '看清每笔人情与资助背后的隐性条件，不接让自己丧失主动权的昂贵馈赠。',
      imagery: '锦衣商人一手持平衡天平，一手向跪地的两位旅人分送金币，上方排列六枚星币。'
    },
    {
      id: 70, num: 'VII', zhName: '星币七', enName: 'SEVEN OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['阶段盘点', '耐心等待', '评估回报', '微调耕作'],
      reversedKeywords: ['急于收割', '投入低效', '心生倦怠', '盲目换道'],
      uprightMeaning: '前期投入已经长出了可见的苗头，此刻适合停下来扶锄检视：哪些枝条值得继续浇水，哪些需要修剪等待成熟。',
      reversedMeaning: '反复焦虑回报太慢只会让你提前拔苗助长，但也有可能是投入本身回报率太低，需要诚实评估是否该调整策略。',
      uprightDecision: '用数据和复利视角检视过去一段时间的投入产出比，微调方法而非草率全盘推翻。',
      reversedDecision: '分清“需要时间沉淀”和“方向本身低效”，若长期零进展就果断重新配置精力。',
      imagery: '农人倚靠长柄工具静立藤蔓旁，端详枝叶间结出的六枚星币与脚下第七枚。'
    },
    {
      id: 71, num: 'VIII', zhName: '星币八', enName: 'EIGHT OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['精进手艺', '专注打磨', '稳步积累', '踏实重复'],
      reversedKeywords: ['敷衍应付', '陷入机械', '完美主义拖延', '缺乏成长'],
      uprightMeaning: '真正的底气来自不受打扰的刻意练习与持续精进。把眼前的手艺再磨细一分，市场和时间都会给出实在回报。',
      reversedMeaning: '要么心态浮躁急于跳过基本功，要么埋头死干却忘了抬头看方向，或者被过度完美的细节强迫症拖住交付。',
      uprightDecision: '屏蔽无关噪音，每天留出固定整块时间专注打磨最核心的一项硬本领。',
      reversedDecision: '先设定“足够好用”的交付线，同时检视当下重复劳动是否在真的让你变强。',
      imagery: '工匠端坐长凳低头专心雕琢星币，木柱旁整齐悬挂已完成的六枚作品。'
    },
    {
      id: 72, num: 'IX', zhName: '星币九', enName: 'NINE OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['独立丰盈', '自足从容', '自律成果', '生活品质'],
      reversedKeywords: ['过度消耗', '华而不实', '财务漏洞', '孤独缺位'],
      uprightMeaning: '凭借长期自律与扎实积累，你正享受着属于自己的宽裕、从容与独立空间。这份体面是你亲手种出来的。',
      reversedMeaning: '为了维持体面而产生不必要的超额消费，或虽然物质独立却隐约感到缺乏真实联结与松弛感。',
      uprightDecision: '安心享受自己靠努力挣来的自主权，并继续守住审慎的理财与生活纪律。',
      reversedDecision: '检查账单里为“别人眼光”买单的部分，把精力还给真正滋养身心的核心需要。',
      imagery: '盛装女子立于挂满星币的葡萄庄园中，手臂停落戴眼罩的驯鹰，脚边蜗牛缓行。'
    },
    {
      id: 73, num: 'X', zhName: '星币十', enName: 'TEN OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['长久稳固', '基业传承', '家庭安稳', '复利丰厚'],
      reversedKeywords: ['家族摩擦', '短期波动', '遗产/分配争议', '结构松动'],
      uprightMeaning: '这指向跨周期的稳定结构——不只是单次进账，而是制度、家庭、团队与声誉共同筑起的长期护城河。',
      reversedMeaning: '看似庞大的结构里可能暗藏分配不公、陈旧观念摩擦或短期财务断层，需要提前理顺长期规则。',
      uprightDecision: '以三到五年的周期衡量眼下选择，优先搭建可复利、可延续的资产与关系系统。',
      reversedDecision: '把涉及共同财产、责任与长远分配的问题摊在明面上，立清书面协议。',
      imagery: '白发长者抚犬静坐门廊，门内年轻伴侣与孩童交谈，十枚星币排成生命之树形。'
    },
    {
      id: 74, num: 'PAGE', zhName: '星币侍从', enName: 'PAGE OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['踏实学习', '新技能起步', '谨慎规划', '可靠讯息'],
      reversedKeywords: ['拖延散漫', '空想不动', '错失细节', '缺乏耐心'],
      uprightMeaning: '一个值得认真投入的学习计划、工作邀约或务实新课题正在出现。保持谦虚与耐心，把基础打牢比炫技重要。',
      reversedMeaning: '计划写得很细致，实际却一直拖着没开第一步，或者在枯燥的基础阶段早早失去耐心转头刷手机。',
      uprightDecision: '把抽象目标拆成每天能完成的具体小练习，老老实实记录反馈并迭代。',
      reversedDecision: '放下完美计划表，今天就用 25 分钟完成最小的第一节实操动作。',
      imagery: '绿衣少年立于开花草地，双手珍重平捧一枚星币凝神端详。'
    },
    {
      id: 75, num: 'KNIGHT', zhName: '星币骑士', enName: 'KNIGHT OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['稳步兑现', '极度可靠', '耐心推进', '守时重诺'],
      reversedKeywords: ['过于迟缓', '固步自封', '枯燥停滞', '错失节奏'],
      uprightMeaning: '速度或许不是最快，但每一步都踩在最扎实的泥土上。靠着持久与履约能力，他最终总能把事情稳稳送到终点。',
      reversedMeaning: '过于谨慎求稳演变成了死板拖延，环境已经变了却还在原地机械执行旧流程，白白错过应变的时机。',
      uprightDecision: '坚持按部就班把每一项承诺按时交足，用长期可靠性赢得最高信任。',
      reversedDecision: '问自己“我是在求稳，还是在害怕改变”；给枯燥任务引入更聪明的提效办法。',
      imagery: '黑甲骑士端坐静立的挽马背上，双手稳持星币审视眼前大片已耕沃土。'
    },
    {
      id: 76, num: 'QUEEN', zhName: '星币王后', enName: 'QUEEN OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['务实滋养', '精明管家', '稳定温暖', '照顾周全'],
      reversedKeywords: ['过度操心', '金钱焦虑', '工作生活失衡', '疏于自照'],
      uprightMeaning: '她把现实智慧与生活温度结合得极好——既能管住账本与效率，也能让身边人感到踏实被照顾。',
      reversedMeaning: '总是忙着替所有人兜底操心，自己却累到连一顿舒心饭都顾不上，或者因紧绷的金钱焦虑失去了松弛感。',
      uprightDecision: '用务实且温和的方式同时照顾好效率、预算与身心舒适度，做好长远打理。',
      reversedDecision: '停掉过度包办，把属于别人自己该承担的事交还回去，先安顿好自己的日常。',
      imagery: '红袍王后坐在雕满果实的石座上低首呵护膝上星币，林间草地生机盎然，野兔奔跃。'
    },
    {
      id: 77, num: 'KING', zhName: '星币国王', enName: 'KING OF PENTACLES', arcana: 'minor', suit: 'pentacles', element: '土',
      uprightKeywords: ['丰厚稳健', '商业远见', '掌控全局', '值得托付'],
      reversedKeywords: ['贪婪守财', '顽固短视', '过度保守', '利益至上'],
      uprightMeaning: '长期积累、稳健管理与务实判断已经汇聚成强大的现实掌控力。适合做大额配置、长期合作与稳健扩盘。',
      reversedMeaning: '如果把一切都只换算成眼前账面数字，反而容易因短视、固执或吝啬错失更有生命力的新机会与真伙伴。',
      uprightDecision: '遵循稳健经营与长期复利原则拍板，重信誉、看现金流、不做虚浮冒险。',
      reversedDecision: '复盘自己是否被陈旧安全感或短期利益锁死，必要时为真正长期价值留出预算。',
      imagery: '身披葡萄藤长袍的国王坐于公牛石座，手持权杖与星币，城堡稳立繁茂花园之中。'
    }
  ];

  root.TaroTaste = root.TaroTaste || {};
  root.TaroTaste.CARDS = CARDS;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CARDS;
  }
})(typeof window !== 'undefined' ? window : globalThis);
