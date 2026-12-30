// 全站共用的演示数据（模拟）。各页面指标均由此汇总，保持一致。
export const sum = (a, k) => a.reduce((s, x) => s + (typeof k === 'function' ? k(x) : k ? x[k] : x), 0)
export const n = (v, d = 0) => Number(v).toLocaleString('zh-CN', { minimumFractionDigits: d, maximumFractionDigits: d })
export const yuan = (v) => '¥ ' + n(Math.round(v))
export const wan = (v) => (v / 10000).toFixed(2)
export const pct = (a, b) => (b ? (a / b) * 100 : 0).toFixed(1)
const r2 = (v) => Math.round(v)

// 劳务派遣：客户均以泛称表示
export const dispatchClients = [
  { client: '某电子制造客户 A', heads: 39, hours: 7853, price: 28.6, wageRate: 24.1, diffH: 0, st: '已确认' },
  { client: '某精密加工客户 B', heads: 31, hours: 6217, price: 27.8, wageRate: 23.5, diffH: -46, st: '有差异' },
  { client: '某物流仓储客户 C', heads: 24, hours: 4726, price: 27.4, wageRate: 23.2, diffH: 0, st: '待确认' },
  { client: '某食品加工客户 D', heads: 18, hours: 3489, price: 26.9, wageRate: 22.8, diffH: -28, st: '有差异' },
  { client: '某五金加工客户 E', heads: 13, hours: 2518, price: 27.6, wageRate: 23.4, diffH: 0, st: '已确认' },
  { client: '某商贸客户 F', heads: 9, hours: 1736, price: 26.5, wageRate: 22.6, diffH: 0, st: '已确认' },
].map((c, i) => ({
  ...c,
  settleN: r2(c.hours * c.price),
  wageN: r2((c.hours - c.diffH) * c.wageRate),
  diffN: r2(c.diffH * c.price),
  idx: i,
})).map((c) => ({ ...c, profitN: c.settleN - c.wageN }))

export const dispatchTotals = {
  heads: sum(dispatchClients, 'heads'),
  hours: sum(dispatchClients, 'hours'),
  settle: sum(dispatchClients, 'settleN'),
  wage: sum(dispatchClients, 'wageN'),
  profit: sum(dispatchClients, 'profitN'),
  diff: sum(dispatchClients, 'diffN'),
  diffCount: dispatchClients.filter((c) => c.diffN).length,
}

export const contractAmount = 4188384
export const zsMonthly = r2(contractAmount / 12)

// 项目：合同岗位、今日排班、今日实到、人均月综合人工成本
const rawProjects = [
  { key: 'zs', name: '樟实集团保洁项目', short: '樟实保洁', biz: '清洁保洁', contract: 49, plan: 48, actual: 48, staff: 55, perCost: 4896, income: zsMonthly - 1860, other: 34176, pay: 0, rs: '待结算' },
  { key: 'cl', name: '某物业小区保洁项目 A', short: '小区保洁A', biz: '清洁保洁', contract: 23, plan: 23, actual: 22, staff: 26, perCost: 4638, income: 158764, other: 14237, pay: 1, rs: '已回款' },
  { key: 'sz', name: '某道路清扫保洁项目 A', short: '道路清扫A', biz: '市政环卫', contract: 87, plan: 86, actual: 84, staff: 98, perCost: 4817, income: 742386, other: 153842, pay: 0.713, rs: '部分回款' },
  { key: 'lh', name: '某绿化养护项目 A', short: '绿化养护A', biz: '园林绿化', contract: 17, plan: 17, actual: 17, staff: 19, perCost: 5174, income: 142673, other: 21865, pay: 1, rs: '已回款' },
  { key: 'pq', name: '某劳务派遣项目（6 家客户）', short: '劳务派遣', biz: '劳务派遣', contract: 131, plan: 130, actual: 127, staff: dispatchTotals.heads, perCost: 0, income: dispatchTotals.settle, other: 6837, pay: 0.846, rs: '部分回款' },
  { key: 'wy', name: '某物业小区物业项目 B', short: '小区物业B', biz: '物业管理', contract: 26, plan: 25, actual: 24, staff: 28, perCost: 5368, income: 213847, other: 27936, pay: 0.382, rs: '逾期' },
  { key: 'rb', name: '某机器人租赁项目 A', short: '机器人租赁A', biz: '机器人租售', contract: 4, plan: 4, actual: 4, staff: 4, perCost: 6835, income: 78642, other: 32784, pay: 1, rs: '已回款' },
]
export const projects = rawProjects.map((p, i) => {
  const labor = p.key === 'pq' ? dispatchTotals.wage : r2(p.staff * p.perCost)
  const profit = p.income - labor - p.other
  const got = r2(p.income * p.pay)
  const contractHours = p.contract * 8 * 26
  const actualHours = p.key === 'pq'
    ? dispatchTotals.hours - dispatchClients.reduce((s, c) => s + c.diffH, 0)
    : r2(p.actual * 8 * 26 + [137, -46, 218, 35, 0, -72, 12][i])
  return {
    ...p, labor, profit, got, contractHours, actualHours,
    dailyCost: r2(p.actual * (p.staff ? labor / p.staff : 0) / 26),
  }
})
export const P = Object.fromEntries(projects.map((p) => [p.key, p]))
export const totals = {
  projects: projects.length,
  contract: sum(projects, 'contract'),
  plan: sum(projects, 'plan'),
  actual: sum(projects, 'actual'),
  staff: sum(projects, 'staff'),
  income: sum(projects, 'income'),
  labor: sum(projects, 'labor'),
  other: sum(projects, 'other'),
  profit: sum(projects, 'profit'),
  got: sum(projects, 'got'),
  overdue: sum(projects.filter((p) => p.rs === '逾期'), (p) => p.income - p.got),
  contractHours: sum(projects, 'contractHours'),
  actualHours: sum(projects, 'actualHours'),
}

// 樟实项目月度结算：服务期未公开，按 12 个月均摊测算
const zsPrev = [
  ['6月', 1360, 259873, 26784, 1],
  ['7月', 2840, 263418, 31562, 1],
  ['8月', 970, 261736, 33817, 1],
  ['9月', 3250, 266192, 29643, 1],
  ['10月', 1120, 272846, 28035, 1],
  ['11月', 2260, 267315, 30192, 0.618],
]
export const zsMonths = [
  ...zsPrev.map(([m, deduct, labor, other, pay]) => ({
    m, deduct, income: zsMonthly - deduct, labor, other,
    got: r2((zsMonthly - deduct) * pay),
  })),
  { m: '12月', deduct: 1860, income: P.zs.income, labor: P.zs.labor, other: P.zs.other, got: P.zs.got },
].map((x) => ({ ...x, cost: x.labor + x.other, profit: x.income - x.labor - x.other }))

// 车辆
export const vehicles = [
  { plate: '粤S·F3827', type: '洗扫车', model: '18吨洗扫车（盈峰环境）', driver: '司机 A03', status: '作业中', speed: 11, road: '莞樟西路—莞樟东路', lat: 22.9096, lng: 114.0689, km: 46.8 },
  { plate: '粤S·D6914', type: '洒水车', model: '15吨洒水车（中联环境）', driver: '司机 A07', status: '作业中', speed: 17, road: '东城路', lat: 22.9195, lng: 114.0649, km: 52.3 },
  { plate: '粤S·K2758', type: '压缩车', model: '8吨后装压缩式垃圾车（宇通）', driver: '司机 A02', status: '行驶中', speed: 34, road: '圩镇广场路收运线', lat: 22.9031, lng: 114.0617, km: 38.6 },
  { plate: '粤S·H8462', type: '护栏清洗车', model: '护栏清洗车（福龙马）', driver: '司机 A11', status: '停留', speed: 0, road: '石新路', lat: 22.9134, lng: 114.0834, km: 27.9 },
  { plate: '粤S·B5173', type: '洗扫车', model: '12吨洗扫车（盈峰环境）', driver: '司机 A05', status: '作业中', speed: 9, road: '樟罗西城路', lat: 22.9153, lng: 114.0621, km: 41.7 },
  { plate: '粤S·E9306', type: '洒水车', model: '10吨洒水车（福龙马）', driver: '司机 A09', status: '行驶中', speed: 26, road: '官仓路', lat: 22.9241, lng: 114.0993, km: 49.2 },
  { plate: '粤S·J1649', type: '压缩车', model: '5吨压缩式垃圾车（中联环境）', driver: '司机 A04', status: '离线', speed: 0, road: '百果洞社区收运线', lat: 22.9103, lng: 114.0486, km: 32.4 },
  { plate: '粤S·C7285', type: '压缩车', model: '8吨压缩式垃圾车（盈峰环境）', driver: '司机 A12', status: '作业中', speed: 14, road: '柏峰路收运线', lat: 22.9237, lng: 114.0741, km: 35.8 },
  { plate: '粤S·G4031', type: '雾炮车', model: '抑尘雾炮车（东风）', driver: '司机 A06', status: '维修', speed: 0, road: '樟木头南城路', lat: 22.9015, lng: 114.0643, km: 0 },
  { plate: '粤S·L8560', type: '洗扫车', model: '洗扫车（福龙马 8吨）', driver: '司机 A08', status: '作业中', speed: 12, road: '东深路', lat: 22.9031, lng: 114.0752, km: 43.5 },
]
export const vehicleOnline = vehicles.filter((v) => !['离线', '维修'].includes(v.status)).length

// 机器人
export const robots = [
  { id: 'R-01', model: '室内洗地机器人', site: '樟实集团保洁项目', mode: '项目自用', status: '运行中', battery: 73, areaN: 2386, hours: 5.6, next: '01-16', down: 0.4 },
  { id: 'R-02', model: '室内洗地机器人', site: '某机器人租赁项目 A', mode: '租赁', status: '运行中', battery: 61, areaN: 2147, hours: 5.2, next: '01-12', down: 0 },
  { id: 'R-03', model: '吸尘机器人', site: '某物业小区物业项目 B', mode: '项目自用', status: '待机', battery: 89, areaN: 1763, hours: 3.8, next: '12-31', down: 1.2 },
  { id: 'R-05', model: '室外清扫机器人', site: '某机器人租赁项目 A', mode: '租赁', status: '运行中', battery: 46, areaN: 4819, hours: 6.7, next: '01-21', down: 1.6 },
  { id: 'R-07', model: '室外清扫机器人', site: '某物业小区物业项目 B', mode: '售出维保', status: '故障', battery: 17, areaN: 684, hours: 1.1, next: '12-30', down: 7.3 },
  { id: 'R-09', model: '室内洗地机器人', site: '某机器人租赁项目 A', mode: '租赁', status: '充电中', battery: 32, areaN: 1928, hours: 4.6, next: '01-07', down: 0.5 },
  { id: 'R-11', model: '吸尘机器人', site: '某机器人租赁项目 A', mode: '租赁', status: '运行中', battery: 57, areaN: 1634, hours: 4.1, next: '01-18', down: 0 },
].map((r) => ({ ...r, area: n(r.areaN) }))

// 工单
const plans = [
  ['莞樟东路', '垃圾满溢', '莞樟东路公交站旁垃圾桶满溢，外卖袋和塑料瓶散落在候车亭周边。', '早班', '保洁员 B07'],
  ['百果洞社区', '路面污染', '百果洞水果批发市场门口有腐烂果皮和汁水，路过行人反映地面湿滑。', '早班', '保洁员 B03'],
  ['樟实集团保洁项目', '卫生间清洁', '办公区域男卫生间水台积水，垃圾桶未及时清理，纸巾余量不足。', '早班', '保洁员 B12'],
  ['圩镇广场路', '暴露垃圾', '圩镇广场路餐饮店收摊后，门前堆放了七八袋餐厨垃圾。', '中班', '保洁员 B09'],
  ['石新路', '道路遗撒', '石新路公交站附近有货车遗撒的泥沙，非机动车道较为明显。', '早班', '洗扫车粤S·F3827'],
  ['官仓路', '果皮箱破损', '官仓路路边分类果皮箱箱盖脱落，箱体倾斜。', '中班', '维修员 W02'],
  ['樟木头南城路', '河道周边垃圾', '樟木头南城路绿化带内飘挂塑料袋，树穴里有烟头和纸屑。', '早班', '保洁员 B15'],
  ['东深路', '落叶堆积', '东深路辅道两侧落叶较多，雨水口被落叶遮挡。', '早班', '洗扫车粤S·L8560'],
  ['柏峰路', '垃圾收运', '柏峰路垃圾收集点完成收运后仍有渗滤液，附近住户反映有异味。', '夜班', '司机 A12'],
  ['景福路', '绿化带垃圾', '景福路分车带内有饮料瓶和广告传单，影响市容。', '中班', '保洁员 B18'],
  ['樟罗西城路', '建筑废料', '樟罗西城路人行道上有零散瓷砖碎片和水泥袋。', '早班', '保洁员 B21'],
  ['某物业小区物业项目 B', '公共区域清洁', '3 栋 1 层电梯厅刚装修搬运完，地面有石膏粉尘和脚印。', '中班', '保洁员 B24'],
]
let seed = 20261230
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
const pad = (v) => String(v).padStart(2, '0')
const fmtMin = (m) => pad(Math.floor(m / 60)) + ':' + pad(m % 60)
const dur = (m) => (m >= 60 ? Math.floor(m / 60) + ' 小时 ' + (m % 60) + ' 分' : m + ' 分钟')

export const orderDays = []
export const orders = []
// 数据截至 2026-12-30 16:47
for (let day = 24; day <= 30; day++) {
  const isWeekend = [26, 27].includes(day)
  const count = day === 30 ? 23 : (isWeekend ? 17 : 21) + Math.floor(rnd() * 9)
  const dstr = '12-' + pad(day)
  const list = []
  for (let i = 0; i < count; i++) {
    const p = plans[Math.floor(rnd() * plans.length)]
    const sr = rnd()
    const src = p[0] === '樟实集团保洁项目' ? '客户反馈' : p[0].includes('物业') ? '物业报修' : sr < 0.36 ? '市民投诉' : sr < 0.9 ? '巡查上报' : '客户反馈'
    const start = p[3] === '夜班' ? 19 * 60 + Math.floor(rnd() * 180) : p[3] === '中班' ? 14 * 60 + Math.floor(rnd() * 150) : 6 * 60 + 20 + Math.floor(rnd() * 440)
    list.push({ p, src, start })
  }
  list.sort((a, b) => a.start - b.start)
  // 按当地时间截至下午，过滤今日稍后的事项
  const usable = day === 30 ? list.filter((x) => x.start <= 16 * 60 + 41) : list
  usable.forEach((x, i) => {
    const { p, src, start } = x
    const dispatch = 2 + Math.floor(rnd() * 11)
    let handle = 24 + Math.floor(rnd() * 83)
    const forceOver = rnd() < 0.105
    if (forceOver) handle = 128 + Math.floor(rnd() * 67)
    const review = 7 + Math.floor(rnd() * 29)
    const now = 16 * 60 + 47
    let status = '已闭环'
    if (day === 30) {
      const elapsed = now - start
      if (elapsed < dispatch) status = '待派单'
      else if (elapsed < dispatch + handle) status = '处理中'
      else if (elapsed < dispatch + handle + review) status = '待复查'
    }
    const done = Math.min(1439, start + dispatch + handle)
    const closed = Math.min(1439, done + review)
    const endPoint = day === 30 && (status === '处理中' || status === '待派单') ? now : done
    const overMin = Math.max(0, endPoint - start - 120)
    const overdue = overMin > 0
    const at = (m) => dstr + ' ' + fmtMin(m)
    const shift = start >= 19 * 60 ? '夜班' : start >= 14 * 60 ? '中班' : '早班'
    const timeline = [{ t: at(start), a: src + '：' + p[2], type: 'primary' }]
    if (status !== '待派单') timeline.push({ t: at(start + dispatch), a: '按责任路段及' + shift + '派单至' + p[4], type: 'primary' })
    if (overdue) timeline.push({ t: at(start + 120), a: '超过 2 小时处理时限，自动升级至班组长 L03', type: 'danger' })
    if (overdue && overMin >= 40) timeline.push({ t: at(start + 160), a: '持续超时 40 分钟，二次升级至项目主管 M01', type: 'danger' })
    if (status === '待复查' || status === '已闭环') timeline.push({ t: at(done), a: p[4] + '上传现场处理前后记录，提交复查', type: 'warning' })
    if (status === '已闭环') timeline.push({ t: at(closed), a: '班组长 L03 复查合格，工单闭环', type: 'success' })
    orders.push({
      id: 'GD-202612' + pad(day) + '-' + String(i + 1).padStart(3, '0'),
      day, src, type: p[1], road: p[0], shift,
      owner: status === '待派单' ? '—' : p[4],
      created: at(start), doneAt: at(done),
      limit: status === '已闭环' ? '已按时' : '剩余 ' + dur(Math.max(0, 120 - (now - start))),
      overdue, over: dur(overMin),
      escalate: overMin >= 40 ? '项目主管 M01' : '班组长 L03',
      status, desc: p[2], timeline,
      minutes: status === '已闭环' || status === '待复查' ? dispatch + handle : null,
    })
  })
  const todayList = orders.filter((o) => o.day === day)
  orderDays.push({
    day, label: dstr, total: todayList.length,
    closed: todayList.filter((o) => o.status === '已闭环').length,
    overdue: todayList.filter((o) => o.overdue).length,
  })
}
orders.reverse()

orders.unshift({
 id: 'GD-20261230-024', day: 30, src: '市民投诉', type: '垃圾满溢', road: '莞樟西路',
 shift: '中班', owner: '—', created: '12-30 16:43', doneAt: '', limit: '剩余 1 小时 56 分',
 overdue: false, over: '0 分钟', escalate: '', status: '待派单',
 desc: '莞樟西路公交站旁垃圾满溢，纸箱和泡沫盒堆在站牌下，挡住了部分人行道。',
 timeline: [{ t: '12-30 16:43', a: '市民投诉：莞樟西路公交站旁垃圾满溢，等待调度派单', type: 'primary' }],
 minutes: null,
})
orderDays[orderDays.length - 1].total++

export const todayOrders = orders.filter((o) => o.day === 30)
