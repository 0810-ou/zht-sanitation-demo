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
      <div class="card"><h3>合同岗位工时 vs 实到工时 <span class="sub">本周 · 按项目</span></h3><div ref="cmp" class="chart"></div></div>
      <div class="card"><h3>人工成本构成 <span class="sub">本月</span></h3><div ref="cost" class="chart"></div></div>
    </div>
    <div class="card mb">
      <h3>本周排班表 <span class="sub">樟实保洁项目 · 点击格子可调整</span></h3>
      <el-table :data="roster" border size="small">
        <el-table-column prop="name" label="人员" width="110" fixed />
        <el-table-column prop="post" label="岗位" width="100" />
        <el-table-column v-for="(d, i) in days" :key="d" :label="d" align="center" min-width="80">
          <template #default="{ row }">
            <el-tag v-if="row.s[i] !== '休'" size="small" :type="shiftType(row.s[i])" :effect="row.s[i].includes('替') ? 'dark' : 'light'">{{ row.s[i] }}</el-tag>
            <span v-else class="muted">休</span>
          </template>
        </el-table-column>
        <el-table-column prop="hours" label="本周工时" width="90" align="center" />
      </el-table>
      <div class="legend" style="margin-top:10px"><span><i style="background:#0f9d6e"></i>早班 06:00-14:00</span><span><i style="background:#2f7cf6"></i>中班 14:00-22:00</span><span><i style="background:#8b5cf6"></i>夜班 22:00-06:00</span><span><i style="background:#f59e0b"></i>替班</span></div>
    </div>
    <div class="grid half">
      <div class="card">
        <h3>替班记录 <span class="sub">近 7 日</span></h3>
        <el-table :data="subs" size="small">
          <el-table-column prop="date" label="日期" width="70" />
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
const kpis = [
  { l: '合同岗位数', v: 451, u: '岗', d: '18 个项目合计' },
  { l: '今日实到', v: 426, u: '人', d: '缺岗 25 人，已替班 19 人' },
  { l: '本月实到工时', v: '92,480', u: '小时', d: '合同工时 96,300 小时，达成 96.0%' },
  { l: '本月替班', v: 138, u: '人次', d: '请假 82 · 旷工 11 · 临时增援 45' },
  { l: '本月人工成本', v: '186.4', u: '万元', d: '其中加班/替班 9.7 万', c: '#f59e0b' },
]
const days = ['周一 12-28', '周二 12-29', '周三 12-30', '周四 12-31', '周五 01-01', '周六 01-02', '周日 01-03']
const roster = [
  { name: '保洁员 B01', post: '楼层保洁', s: ['早班', '早班', '早班', '早班', '早班', '休', '早班'], hours: 48 },
  { name: '保洁员 B02', post: '楼层保洁', s: ['早班', '早班', '休', '早班', '早班', '早班', '早班'], hours: 48 },
  { name: '保洁员 B03', post: '大堂保洁', s: ['中班', '中班', '中班', '中班', '休', '中班', '中班'], hours: 48 },
  { name: '保洁员 B04', post: '卫生间专岗', s: ['早班', '休', '早班', '早班', '早班', '早班', '中班'], hours: 48 },
  { name: '保洁员 B05', post: '外围保洁', s: ['休', '早班', '早班', '早班', '早班', '早班', '早班'], hours: 48 },
  { name: '保洁员 B12', post: '楼层保洁', s: ['中班', '中班', '替班(中)', '中班', '中班', '休', '中班'], hours: 48 },
  { name: '保洁员 B15', post: '夜班巡保', s: ['夜班', '夜班', '夜班', '休', '夜班', '夜班', '夜班'], hours: 48 },
  { name: '领班 L02', post: '领班', s: ['早班', '早班', '早班', '早班', '早班', '早班', '休'], hours: 48 },
]
const shiftType = (s) => (s.includes('替') ? 'warning' : s.startsWith('早') ? 'success' : s.startsWith('中') ? 'primary' : 'info')
const subs = [
  { date: '12-30', proj: '樟实保洁项目', shift: '夜班', absent: 'B16', reason: '病假', sub: 'B12', ok: true },
  { date: '12-30', proj: '樟实保洁项目', shift: '夜班', absent: 'B18', reason: '事假', sub: 'B20', ok: false },
  { date: '12-29', proj: '市政一标', shift: '早班', absent: 'B31', reason: '旷工', sub: 'B33', ok: true },
  { date: '12-28', proj: '写字楼物业', shift: '白班', absent: 'B22', reason: '年假', sub: 'B25', ok: true },
  { date: '12-27', proj: '园区绿化', shift: '早班', absent: 'G04', reason: '工伤', sub: 'G09', ok: true },
]
const posts = [
  { proj: '樟实保洁项目', contract: 86, plan: 86, actual: 81, cost: '¥ 14,820' },
  { proj: '市政道路清扫一标', contract: 132, plan: 130, actual: 126, cost: '¥ 22,460' },
  { proj: '园区绿化养护', contract: 38, plan: 38, actual: 37, cost: '¥ 6,930' },
  { proj: '派遣驻厂', contract: 120, plan: 118, actual: 112, cost: '¥ 19,850' },
  { proj: '写字楼物业', contract: 54, plan: 54, actual: 50, cost: '¥ 8,760' },
]
const cmp = ref(), cost = ref()
useChart(cmp, () => ({
  tooltip: { trigger: 'axis' }, legend: { top: 0 }, grid: { left: 50, right: 20, top: 36, bottom: 30 },
  xAxis: { type: 'category', data: ['樟实保洁', '市政一标', '园区绿化', '派遣驻厂', '写字楼物业', '机器人运维'] },
  yAxis: { type: 'value', name: '小时' },
  series: [
    { name: '合同岗位工时', type: 'bar', barWidth: 16, data: [4128, 6336, 1824, 5760, 2592, 480], itemStyle: { color: '#c9d6d1', borderRadius: [4, 4, 0, 0] } },
    { name: '实到工时', type: 'bar', barWidth: 16, data: [3950, 6102, 1760, 5380, 2440, 480], itemStyle: { color: '#0f9d6e', borderRadius: [4, 4, 0, 0] } },
  ],
}))
useChart(cost, () => ({
  color: ['#0f9d6e', '#2f7cf6', '#f59e0b', '#8b5cf6', '#e5484d'], tooltip: { trigger: 'item', formatter: '{b}: {c} 万元 ({d}%)' }, legend: { bottom: 0 },
  series: [{ type: 'pie', radius: ['42%', '68%'], center: ['50%', '44%'], label: { formatter: '{b}\n{c}万' }, data: [
    { name: '基本工资', value: 132.6 }, { name: '社保公积金', value: 28.4 }, { name: '加班/替班', value: 9.7 }, { name: '临时工', value: 11.2 }, { name: '福利补贴', value: 4.5 }] }],
}))
</script>
