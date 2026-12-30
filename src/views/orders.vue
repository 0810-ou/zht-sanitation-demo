<template>
  <div>
    <div class="page-head">
      <div><h2>工单中心</h2><p>投诉 / 巡查上报 → 派单 → 处理（清扫前后照片）→ 复查 → 闭环，超时自动升级</p></div>
      <el-button type="primary"><el-icon><Plus /></el-icon>&nbsp;新建工单</el-button>
    </div>
    <div class="grid kpis k5">
      <div class="card kpi" v-for="k in kpis" :key="k.l"><div class="label">{{ k.l }}</div><div class="value" :style="{ color: k.c }">{{ k.v }}<small>{{ k.u }}</small></div><div class="delta">{{ k.d }}</div></div>
    </div>
    <div class="card mb">
      <el-steps :active="3" align-center finish-status="success" style="margin-bottom: 4px">
        <el-step title="受理登记" description="市民投诉 / 巡查 / AI 识别" />
        <el-step title="派单" description="按路段 + 班次匹配责任人" />
        <el-step title="现场处理" description="上传清扫前 / 后照片" />
        <el-step title="复查" description="班组长现场或远程复核" />
        <el-step title="闭环归档" description="计入考核与项目报表" />
      </el-steps>
    </div>
    <div class="card">
      <div style="display:flex;gap:10px;margin-bottom:12px;flex-wrap:wrap">
        <el-input v-model="kw" placeholder="搜索工单号 / 路段" style="width:220px" clearable />
        <el-select v-model="status" placeholder="状态" style="width:140px" clearable>
          <el-option v-for="s in ['待派单','处理中','待复查','已闭环']" :key="s" :label="s" :value="s" />
        </el-select>
        <el-select v-model="src" placeholder="来源" style="width:140px" clearable>
          <el-option v-for="s in ['市民投诉','巡查上报','物业报修','客户反馈']" :key="s" :label="s" :value="s" />
        </el-select>
        <el-checkbox v-model="onlyOver">只看超时</el-checkbox>
      </div>
      <el-table :data="filtered" :row-class-name="({ row }) => (row.overdue ? 'row-overdue' : '')" @row-click="open" style="cursor:pointer">
        <el-table-column prop="id" label="工单号" width="160" />
        <el-table-column prop="src" label="来源" width="90" />
        <el-table-column prop="type" label="类型" width="100" />
        <el-table-column prop="road" label="路段 / 位置" min-width="170" />
        <el-table-column prop="shift" label="班次" width="80" />
        <el-table-column prop="owner" label="责任人" width="90" />
        <el-table-column prop="created" label="受理时间" width="110" />
        <el-table-column label="时限" width="130">
          <template #default="{ row }"><span v-if="row.overdue" class="tag-overdue">超时 {{ row.over }}</span><span v-else>{{ row.limit }}</span></template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }"><el-tag size="small" :type="stType(row.status)">{{ row.status }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="80"><template #default="{ row }"><el-button link type="primary" @click.stop="open(row)">详情</el-button></template></el-table-column>
      </el-table>
    </div>

    <el-drawer v-model="drawer" size="620px" :title="cur ? '工单详情 · ' + cur.id : ''">
      <template v-if="cur">
        <el-alert v-if="cur.overdue" type="error" :closable="false" show-icon :title="'已超时 ' + cur.over + '，已自动升级至 ' + cur.escalate" style="margin-bottom:14px" />
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="来源">{{ cur.src }}</el-descriptions-item>
          <el-descriptions-item label="类型">{{ cur.type }}</el-descriptions-item>
          <el-descriptions-item label="路段">{{ cur.road }}</el-descriptions-item>
          <el-descriptions-item label="班次">{{ cur.shift }}</el-descriptions-item>
          <el-descriptions-item label="责任人">{{ cur.owner }}</el-descriptions-item>
          <el-descriptions-item label="状态"><el-tag size="small" :type="stType(cur.status)">{{ cur.status }}</el-tag></el-descriptions-item>
          <el-descriptions-item label="问题描述" :span="2">{{ cur.desc }}</el-descriptions-item>
        </el-descriptions>
        <h4 style="margin:18px 0 10px">清扫前后对比</h4>
        <div class="grid half" style="margin-bottom:0">
          <div class="photo before">
            <span class="lbl">处理前 · {{ cur.created }}</span>
            <svg viewBox="0 0 300 150" preserveAspectRatio="none"><rect y="110" width="300" height="40" fill="#4a4034"/><circle cx="70" cy="112" r="16" fill="#2f2a22"/><circle cx="120" cy="118" r="10" fill="#3a332a"/><rect x="180" y="100" width="40" height="18" rx="3" fill="#6b5a3e"/><circle cx="240" cy="114" r="12" fill="#2b261f"/></svg>
            <span>路面垃圾堆积</span>
          </div>
          <div class="photo after">
            <span class="lbl">{{ cur.status === '待派单' || cur.status === '处理中' ? '处理后 · 待上传' : '处理后 · ' + cur.doneAt }}</span>
            <svg v-if="cur.status !== '待派单' && cur.status !== '处理中'" viewBox="0 0 300 150" preserveAspectRatio="none"><rect y="110" width="300" height="40" fill="#177a58"/><path d="M0 112 H300" stroke="#d8fff0" stroke-width="2" stroke-dasharray="10 8"/></svg>
            <span>{{ cur.status === '待派单' || cur.status === '处理中' ? '— 暂无 —' : '路面干净，无遗留垃圾' }}</span>
          </div>
        </div>
        <h4 style="margin:18px 0 10px">处理时间线</h4>
        <el-timeline>
          <el-timeline-item v-for="e in cur.timeline" :key="e.t + e.a" :timestamp="e.t" :type="e.type">{{ e.a }}</el-timeline-item>
        </el-timeline>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
const kpis = [
  { l: '今日工单', v: 63, u: '单', d: '市民投诉 21 · 巡查 34 · 其他 8' },
  { l: '已闭环', v: 51, u: '单', d: '闭环率 81.0%' },
  { l: '超时工单', v: 4, u: '单', d: '已升级 3 单', c: '#e5484d' },
  { l: '平均处理时长', v: 47, u: '分钟', d: '较上周缩短 9 分钟' },
  { l: '复查合格率', v: '96.3', u: '%', d: '返工 2 单' },
]
const tl = (arr) => arr.map(([t, a, type]) => ({ t, a, type }))
const orders = [
  { id: 'GD-20261230-017', src: '市民投诉', type: '垃圾堆积', road: '樟木头大道 128 号旁', shift: '早班', owner: '保洁员 B07', created: '09:56', limit: '2 小时', overdue: true, over: '46 分钟', escalate: '项目主管', status: '待复查', doneAt: '12:10', desc: '人行道垃圾桶满溢，周边散落生活垃圾。',
    timeline: tl([['09:56', '12345 转办市民投诉，系统自动登记', 'primary'], ['09:58', '按路段+班次自动派单：樟木头大道早班 B07', 'primary'], ['11:56', '超过 2 小时处理时限，标红并升级至班组长', 'danger'], ['12:10', 'B07 上传处理前/后照片，提交复查', 'warning'], ['12:26', '仍未复查，二次升级至项目主管', 'danger']]) },
  { id: 'GD-20261230-016', src: '巡查上报', type: '路面污染', road: '莞樟路 与 樟洋路 交叉口', shift: '早班', owner: '洗扫车 A02', created: '10:20', limit: '剩余 38 分钟', overdue: false, status: '处理中', desc: '路口有泥沙和落叶，需洗扫车作业。',
    timeline: tl([['10:20', '巡查员 X03 拍照上报', 'primary'], ['10:22', '派单至莞樟路早班洗扫车 A02', 'primary'], ['10:35', 'A02 到达现场，上传处理前照片', 'warning']]) },
  { id: 'GD-20261230-015', src: '客户反馈', type: '卫生间清洁', road: '樟实集团 3 号楼 2 层卫生间', shift: '白班', owner: '保洁员 B12', created: '09:40', limit: '已按时', overdue: false, status: '已闭环', doneAt: '10:18', desc: '客户反馈卫生间地面有水渍，纸巾不足。',
    timeline: tl([['09:40', '樟实保洁项目客户反馈', 'primary'], ['09:42', '派单至 3 号楼白班 B12', 'primary'], ['10:18', 'B12 上传处理前后照片', 'success'], ['10:30', '项目领班复查合格', 'success'], ['10:31', '工单闭环，计入月度考核', 'success']]) },
  { id: 'GD-20261230-014', src: '巡查上报', type: '果皮箱破损', road: '石新路 公交站', shift: '中班', owner: '—', created: '11:05', limit: '剩余 3 小时', overdue: false, status: '待派单', desc: '果皮箱箱体破损，需更换。',
    timeline: tl([['11:05', '巡查员 X01 上报', 'primary'], ['11:05', '等待调度派单', 'info']]) },
  { id: 'GD-20261230-013', src: '市民投诉', type: '异味', road: '圩镇农贸市场 北门', shift: '早班', owner: '保洁员 B03', created: '07:30', limit: '2 小时', overdue: true, over: '1 小时 12 分', escalate: '片区经理', status: '处理中', desc: '市场北门垃圾收集点异味明显，需冲洗消毒。',
    timeline: tl([['07:30', '市民热线投诉', 'primary'], ['07:33', '派单至圩镇早班 B03', 'primary'], ['09:30', '超时，升级至班组长', 'danger'], ['10:42', '仍未处理完成，升级至片区经理', 'danger']]) },
  { id: 'GD-20261230-012', src: '物业报修', type: '公共区域清洁', road: '写字楼 A 座 大堂', shift: '白班', owner: '保洁员 B21', created: '08:50', limit: '已按时', overdue: false, status: '已闭环', doneAt: '09:25', desc: '大堂地面污渍，需深度清洁。',
    timeline: tl([['08:50', '物业客服登记报修', 'primary'], ['08:52', '派单至 A 座白班 B21', 'primary'], ['09:25', '上传前后照片', 'success'], ['09:40', '客服回访客户，满意', 'success']]) },
  { id: 'GD-20261230-011', src: '巡查上报', type: '绿化带垃圾', road: '东城路 绿化带', shift: '早班', owner: '保洁员 B09', created: '08:10', limit: '已按时', overdue: false, status: '待复查', doneAt: '09:02', desc: '绿化带内有塑料袋、饮料瓶。',
    timeline: tl([['08:10', '巡查上报', 'primary'], ['08:12', '派单至东城路早班 B09', 'primary'], ['09:02', '上传前后照片，提交复查', 'warning']]) },
  { id: 'GD-20261229-058', src: '市民投诉', type: '夜间施工噪音', road: '樟洋路 收运点', shift: '夜班', owner: '司机 A03', created: '22:15', limit: '已按时', overdue: false, status: '已闭环', doneAt: '22:50', desc: '夜间垃圾收运噪音扰民，调整收运时间。',
    timeline: tl([['22:15', '市民投诉', 'primary'], ['22:18', '派单至夜班收运 A03', 'primary'], ['22:50', '调整作业顺序并回复投诉人', 'success'], ['次日 09:00', '回访，投诉人认可', 'success']]) },
  { id: 'GD-20261229-055', src: '巡查上报', type: '道路遗撒', road: '官仓片区 工业路', shift: '中班', owner: '洗扫车 A05', created: '15:40', limit: '2 小时', overdue: true, over: '25 分钟', escalate: '班组长', status: '已闭环', doneAt: '18:05', desc: '货车遗撒砂石。',
    timeline: tl([['15:40', '巡查上报', 'primary'], ['15:43', '派单', 'primary'], ['17:40', '超时，升级至班组长', 'danger'], ['18:05', '处理完成并复查合格', 'success']]) },
]
const kw = ref(''), status = ref(''), src = ref(''), onlyOver = ref(false)
const filtered = computed(() => orders.filter((o) => (!kw.value || (o.id + o.road).includes(kw.value)) && (!status.value || o.status === status.value) && (!src.value || o.src === src.value) && (!onlyOver.value || o.overdue)))
const stType = (s) => ({ 待派单: 'info', 处理中: 'warning', 待复查: 'primary', 已闭环: 'success' }[s])
const drawer = ref(false), cur = ref(null)
const open = (row) => { cur.value = row; drawer.value = true }
</script>
