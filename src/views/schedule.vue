<template>
  <div>
    <div class="page-head">
      <div><h2>排班考勤</h2><p>合同岗位 vs 实到工时 · 缺岗替班 · 人工成本核算</p></div>
      <div><el-button>导出考勤</el-button><el-button type="primary">智能排班</el-button></div>
    </div>
    <div class="grid kpis k5">
      <div class="card kpi" v-for="k in kpis" :key="k.l"><div class="label">{{ k.l }}</div><div class="value" :style="{ color: k.c }">{{ k.v }}<small>{{ k.u }}</small></div><div class="delta">{{ k.d }}</div></div>
    </div>
    <div class="grid two">
      <div class="card"><h3>合同岗位工时 vs 实到工时 <span class="sub">12 月预计 · 按项目</span></h3><div ref="cmp" class="chart"></div></div>
      <div class="card"><h3>人工成本构成 <span class="sub">本月</span></h3><div ref="cost" class="chart"></div></div>
    </div>
    <div class="card mb">
      <h3>本周排班表 <span class="sub">樟实集团保洁项目 · 抽样人员</span></h3>
      <el-table :data="roster" border size="small">
        <el-table-column prop="name" label="人员" width="110" fixed />
        <el-table-column prop="post" label="岗位" width="100" />
        <el-table-column v-for="(d, i) in days" :key="d" :label="d" align="center" min-width="80">
          <template #default="{ row }">
            <el-tag v-if="row.s[i] !== '休'" size="small" :type="shiftType(row.s[i])" :effect="row.s[i].includes('替') ? 'dark' : 'light'">{{ row.s[i] }}</el-tag>
            <span v-else class="muted">休</span>
          </template>
        </el-table-column>
        <el-table-column prop="hours" label="本周计划工时" width="110" align="center" />
        <el-table-column label="12月预计工资" width="120" align="right"><template #default="{ row }">¥ {{ row.wage.toLocaleString('zh-CN') }}</template></el-table-column>
      </el-table>
      <div class="legend" style="margin-top:10px"><span><i style="background:#0f9d6e"></i>早班 06:00-14:00</span><span><i style="background:#2f7cf6"></i>中班 14:00-22:00</span><span><i style="background:#8b5cf6"></i>夜班 22:00-06:00</span><span><i style="background:#f59e0b"></i>替班</span></div>
    </div>
    <div class="grid half">
      <div class="card">
        <h3>替班记录 <span class="sub">近 7 日</span></h3>
        <el-table :data="subs" size="small">
          <el-table-column prop="date" label="登记时间" width="105" />
          <el-table-column prop="proj" label="项目" />
          <el-table-column prop="shift" label="班次" width="70" />
          <el-table-column prop="absent" label="缺岗人员" width="90" />
          <el-table-column prop="reason" label="原因" width="70" />
          <el-table-column prop="sub" label="替班人员" width="90" />
          <el-table-column label="状态" width="80"><template #default="{ row }"><el-tag size="small" :type="row.ok ? 'success' : 'warning'">{{ row.ok ? '已确认' : '待确认' }}</el-tag></template></el-table-column>
        </el-table>
      </div>
      <div class="card">
        <h3>合同岗位与实到对比 <span class="sub">今日</span></h3>
        <el-table :data="posts" size="small">
          <el-table-column prop="proj" label="项目" />
          <el-table-column prop="contract" label="合同岗位" width="80" align="center" />
          <el-table-column prop="plan" label="排班" width="70" align="center" />
          <el-table-column prop="actual" label="实到" width="70" align="center" />
          <el-table-column label="缺口" width="70" align="center"><template #default="{ row }"><span :style="{ color: row.contract - row.actual > 0 ? '#e5484d' : '#0f9d6e', fontWeight: 600 }">{{ row.contract - row.actual }}</span></template></el-table-column>
          <el-table-column prop="cost" label="今日人工成本" width="110" align="right" />
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useChart } from '../useChart'
import { projects, totals as T, sum, n, wan, pct, yuan } from '../data'
const subs = [
  { date: '12-30 09:17', proj: '樟实集团保洁项目', shift: '中班', absent: 'B18', reason: '事假', sub: 'B20', ok: false },
  { date: '12-30 06:42', proj: '樟实集团保洁项目', shift: '早班', absent: 'B16', reason: '病假', sub: 'B12', ok: true },
  { date: '12-29 06:35', proj: '某道路清扫保洁项目 A', shift: '早班', absent: 'A31', reason: '未到岗', sub: 'A33', ok: true },
  { date: '12-28 13:51', proj: '某物业小区物业项目 B', shift: '中班', absent: 'P22', reason: '年假', sub: 'P25', ok: true },
  { date: '12-27 07:13', proj: '某绿化养护项目 A', shift: '早班', absent: 'G04', reason: '病假', sub: 'G09', ok: true },
  { date: '12-26 07:48', proj: '某物业小区保洁项目 A', shift: '早班', absent: 'C08', reason: '临时调岗', sub: 'C11', ok: true },
]
const parts = [['基本工资', 0.706], ['社保单位部分', 0.153], ['加班 / 替班', 0.062], ['临时工', 0.047]]
const costData = parts.map(([name,r])=>({name,value:(T.labor*r/10000).toFixed(2)}))
costData.push({name:'餐补及福利',value:(T.labor/10000-costData.reduce((s,x)=>s+Number(x.value),0)).toFixed(2)})
const kpis = [
  { l: '合同岗位数', v: T.contract, u: '岗', d: T.projects+' 个项目合计 · 在册 '+T.staff+' 人' },
  { l: '今日实到（含替班）', v: T.actual, u: '人', d: '已排班 '+T.plan+' 人，仍缺 '+(T.contract-T.actual)+' 岗' },
  { l: '12 月预计工时', v: n(T.actualHours), u: '小时', d: '合同 '+n(T.contractHours)+' 小时，预计达成 '+pct(T.actualHours,T.contractHours)+'%' },
  { l: '本月替班', v: 117, u: '人次', d: '请假 76 · 未到岗 6 · 临时增援 35' },
  { l: '12 月预计人工成本', v: wan(T.labor), u: '万元', d: '含工资、社保及补贴，与项目经营一致', c: '#d98206' },
]
const days = ['周一 12-28', '周二 12-29', '周三 12-30', '周四 12-31', '周五 01-01', '周六 01-02', '周日 01-03']
const roster = [
  { name: '保洁员 B01', post: '楼层保洁', s: ['早班','早班','早班','早班','早班','休','早班'], wage: 4186 },
  { name: '保洁员 B02', post: '楼层保洁', s: ['早班','早班','休','早班','早班','早班','早班'], wage: 4273 },
  { name: '保洁员 B03', post: '大堂保洁', s: ['中班','中班','中班','中班','休','中班','早班'], wage: 4065 },
  { name: '保洁员 B04', post: '卫生间专岗', s: ['早班','休','早班','早班','早班','早班','中班'], wage: 4328 },
  { name: '保洁员 B05', post: '外围保洁', s: ['休','早班','早班','休','早班','早班','早班'], wage: 3572 },
  { name: '保洁员 B12', post: '机动替班', s: ['中班','休','替班(早)','中班','中班','休','中班'], wage: 3947 },
  { name: '保洁员 B15', post: '夜班巡保', s: ['夜班','夜班','夜班','休','夜班','夜班','夜班'], wage: 4516 },
  { name: '领班 L02', post: '领班', s: ['早班','早班','早班','早班','早班','早班','休'], wage: 5360 },
].map((r,i)=>({...r,hours:r.s.filter(s=>s!=='休').length*8+[1.5,0,2,0.5,0,3,0,1][i]}))
const shiftType = (s) => (s.includes('替') ? 'warning' : s.startsWith('早') ? 'success' : s.startsWith('中') ? 'primary' : 'info')
const posts = projects.map(p=>({proj:p.short,contract:p.contract,plan:p.plan,actual:p.actual,cost:yuan(p.dailyCost)}))
const cmp = ref(), cost = ref()
useChart(cmp, () => ({
  tooltip: { trigger: 'axis' }, legend: { top: 0 }, grid: { left: 55, right: 20, top: 36, bottom: 45 },
  xAxis: { type: 'category', data: projects.map(p=>p.short), axisLabel:{interval:0,fontSize:11} },
  yAxis: { type: 'value', name: '小时' },
  series: [
    { name: '合同岗位工时', type: 'bar', barWidth: 16, data: projects.map(p=>p.contractHours), itemStyle: { color: '#c9d6d1', borderRadius: [4,4,0,0] } },
    { name: '预计实到工时', type: 'bar', barWidth: 16, data: projects.map(p=>p.actualHours), itemStyle: { color: '#0f9d6e', borderRadius: [4,4,0,0] } },
  ],
}))
useChart(cost, () => ({
  color: ['#0f9d6e', '#2f7cf6', '#f59e0b', '#8b5cf6', '#e5484d'], tooltip: { trigger: 'item', formatter: '{b}: {c} 万元 ({d}%)' }, legend: { bottom: 0 },
  series: [{ type: 'pie', radius: ['42%', '66%'], center: ['50%', '44%'], label: { show:false }, data: costData }],
}))
</script>
