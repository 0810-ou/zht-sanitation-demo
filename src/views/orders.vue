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
        <el-select v-model="day" style="width:140px" @change="page=1">
          <el-option label="近 7 日" value="all" />
          <el-option v-for="dd in [30,29,28,27,26,25,24]" :key="dd" :label="'12-'+dd" :value="dd" />
        </el-select>
        <el-checkbox v-model="onlyOver">只看超时</el-checkbox>
      </div>
      <el-table :data="paged" :row-class-name="({ row }) => (row.overdue ? 'row-overdue' : '')" @row-click="open" style="cursor:pointer">
        <el-table-column prop="id" label="工单号" width="160" />
        <el-table-column prop="src" label="来源" width="90" />
        <el-table-column prop="type" label="类型" width="115" />
        <el-table-column prop="road" label="路段 / 位置" min-width="170" />
        <el-table-column prop="shift" label="班次" width="80" />
        <el-table-column prop="owner" label="责任人" width="140" />
        <el-table-column prop="created" label="受理时间" width="125" />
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
            <span>处理前现场示意</span>
          </div>
          <div class="photo after">
            <span class="lbl">{{ cur.status === '待派单' || cur.status === '处理中' ? '处理后 · 待上传' : '处理后 · ' + cur.doneAt }}</span>
            <svg v-if="cur.status !== '待派单' && cur.status !== '处理中'" viewBox="0 0 300 150" preserveAspectRatio="none"><rect y="110" width="300" height="40" fill="#177a58"/><path d="M0 112 H300" stroke="#d8fff0" stroke-width="2" stroke-dasharray="10 8"/></svg>
            <span>{{ cur.status === '待派单' || cur.status === '处理中' ? '— 暂无 —' : '处理后现场示意' }}</span>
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
import { orders, todayOrders, sum, pct } from '../data'
const closed = todayOrders.filter(o=>o.status==='已闭环')
const late = todayOrders.filter(o=>o.overdue)
const handled = todayOrders.filter(o=>o.minutes !== null)
const count = s => todayOrders.filter(o=>o.src===s).length
const kpis = [
  { l: '今日工单', v: todayOrders.length, u: '单', d: '市民投诉 '+count('市民投诉')+' · 巡查 '+count('巡查上报')+' · 其他 '+(count('客户反馈')+count('物业报修')) },
  { l: '已闭环', v: closed.length, u: '单', d: '闭环率 '+pct(closed.length,todayOrders.length)+'%' },
  { l: '今日超时工单', v: late.length, u: '单', d: '已全部推送升级通知', c: '#e5484d' },
  { l: '今日平均处理时长', v: Math.round(sum(handled,'minutes')/handled.length), u: '分钟', d: '近 7 日共 '+orders.length+' 单，超时 '+orders.filter(o=>o.overdue).length+' 单' },
  { l: '待处理 / 待复查', v: todayOrders.length-closed.length, u: '单', d: '数据截至 12-30 16:47' },
]
const kw = ref(''), status = ref(''), src = ref(''), onlyOver = ref(false), day = ref('all'), page = ref(1)
const filtered = computed(() => orders.filter((o) =>
 (day.value==='all' || o.day===day.value) &&
 (!kw.value || (o.id + o.road + o.desc).includes(kw.value)) &&
 (!status.value || o.status === status.value) &&
 (!src.value || o.src === src.value) &&
 (!onlyOver.value || o.overdue)))
const paged = computed(() => filtered.value.slice((page.value-1)*10, page.value*10))
const stType = (s) => ({ 待派单: 'info', 处理中: 'warning', 待复查: 'primary', 已闭环: 'success' }[s])
const drawer = ref(false), cur = ref(null)
const open = (row) => { cur.value = row; drawer.value = true }
</script>
