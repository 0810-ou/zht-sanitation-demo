<template>
  <div>
    <div class="page-head">
      <div><h2>绿化养护</h2><p>按地块管理养护周期：修剪、浇水、施肥、病虫害防治到期自动提醒</p></div>
      <el-button type="primary">生成养护任务</el-button>
    </div>
    <div class="grid kpis">
      <div class="card kpi" v-for="k in kpis" :key="k.l"><div class="label">{{ k.l }}</div><div class="value" :style="{ color: k.c }">{{ k.v }}<small>{{ k.u }}</small></div><div class="delta">{{ k.d }}</div></div>
    </div>
    <div class="grid" style="grid-template-columns: 3fr 2fr; margin-bottom: 16px">
      <div class="card">
        <h3>地块养护状态 <span class="sub">园区绿化养护项目</span></h3>
        <div class="plot-grid">
          <div v-for="p in plots" :key="p.id" class="plot" :style="{ background: pColor(p.state) }">
            <div class="n">{{ p.id }} · {{ p.name }}</div>
            <div class="d">面积 {{ p.area }} ㎡<br>上次：{{ p.last }}<br>下次：{{ p.next }} · {{ p.state }}</div>
          </div>
        </div>
        <div class="legend" style="margin-top:12px"><span><i style="background:#0f9d6e"></i>正常</span><span><i style="background:#f59e0b"></i>3 天内到期</span><span><i style="background:#e5484d"></i>已逾期</span><span><i style="background:#2f7cf6"></i>养护中</span></div>
      </div>
      <div class="card"><h3>各类养护作业完成情况 <span class="sub">本月</span></h3><div ref="bar" class="chart lg"></div></div>
    </div>
    <div class="card">
      <h3>养护周期计划</h3>
      <el-table :data="plans" size="small">
        <el-table-column prop="plot" label="地块" width="140" />
        <el-table-column prop="plant" label="主要植物" />
        <el-table-column prop="task" label="养护内容" width="110" />
        <el-table-column prop="cycle" label="周期" width="90" />
        <el-table-column prop="last" label="上次完成" width="110" />
        <el-table-column prop="next" label="下次计划" width="110" />
        <el-table-column prop="owner" label="责任班组" width="100" />
        <el-table-column label="状态" width="100"><template #default="{ row }"><el-tag size="small" :type="tagType(row.state)">{{ row.state }}</el-tag></template></el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useChart } from '../useChart'
const kpis = [
  { l: '养护地块', v: 24, u: '块', d: '合计 186,000 ㎡' },
  { l: '本月养护任务', v: 142, u: '项', d: '完成 128 项，完成率 90.1%' },
  { l: '3 天内到期', v: 5, u: '块', d: '已自动生成提醒', c: '#f59e0b' },
  { l: '逾期未养护', v: 2, u: '块', d: 'B-03、C-06', c: '#e5484d' },
]
const plots = [
  { id: 'A-01', name: '入口景观', area: 6200, last: '12-26', next: '01-05', state: '正常' },
  { id: 'A-02', name: '中心草坪', area: 9800, last: '12-22', next: '01-02', state: '即将到期' },
  { id: 'A-03', name: '环形绿篱', area: 3100, last: '12-18', next: '01-08', state: '正常' },
  { id: 'B-01', name: '办公楼前', area: 4500, last: '12-29', next: '01-06', state: '养护中' },
  { id: 'B-02', name: '停车场周边', area: 5200, last: '12-20', next: '01-03', state: '正常' },
  { id: 'B-03', name: '宿舍区绿地', area: 7600, last: '12-05', next: '12-26', state: '已逾期' },
  { id: 'C-01', name: '道路分车带', area: 12400, last: '12-24', next: '01-04', state: '正常' },
  { id: 'C-06', name: '河道边坡', area: 8900, last: '12-02', next: '12-28', state: '已逾期' },
]
const pColor = (s) => ({ 正常: 'linear-gradient(135deg,#19b37f,#0b7d57)', 即将到期: 'linear-gradient(135deg,#fbbf24,#e08a06)', 已逾期: 'linear-gradient(135deg,#f26d71,#cf3338)', 养护中: 'linear-gradient(135deg,#5b9bff,#2a66d9)' }[s])
const tagType = (s) => ({ 正常: 'success', 即将到期: 'warning', 已逾期: 'danger', 养护中: 'primary' }[s])
const plans = [
  { plot: 'A-01 入口景观', plant: '造型罗汉松、时花', task: '修剪整形', cycle: '每 10 天', last: '12-26', next: '01-05', owner: '绿化一组', state: '正常' },
  { plot: 'A-02 中心草坪', plant: '台湾草', task: '修剪', cycle: '每 11 天', last: '12-22', next: '01-02', owner: '绿化一组', state: '即将到期' },
  { plot: 'B-01 办公楼前', plant: '灌木球、麦冬', task: '浇水施肥', cycle: '每周', last: '12-29', next: '01-06', owner: '绿化二组', state: '养护中' },
  { plot: 'B-03 宿舍区绿地', plant: '细叶榕、黄榕', task: '修剪', cycle: '每 21 天', last: '12-05', next: '12-26', owner: '绿化二组', state: '已逾期' },
  { plot: 'C-01 道路分车带', plant: '黄金榕、福建茶', task: '病虫害防治', cycle: '每月', last: '12-24', next: '01-24', owner: '绿化三组', state: '正常' },
  { plot: 'C-06 河道边坡', plant: '蟛蜞菊、草皮', task: '除杂草', cycle: '每 26 天', last: '12-02', next: '12-28', owner: '绿化三组', state: '已逾期' },
]
const bar = ref()
useChart(bar, () => ({
  tooltip: { trigger: 'axis' }, legend: { top: 0 }, grid: { left: 40, right: 20, top: 36, bottom: 30 },
  xAxis: { type: 'category', data: ['修剪', '浇水', '施肥', '病虫害防治', '除杂草', '补植'] },
  yAxis: { type: 'value' },
  series: [
    { name: '计划', type: 'bar', data: [38, 46, 16, 12, 20, 10], itemStyle: { color: '#c9d6d1', borderRadius: [4, 4, 0, 0] } },
    { name: '完成', type: 'bar', data: [34, 44, 15, 11, 16, 8], itemStyle: { color: '#0f9d6e', borderRadius: [4, 4, 0, 0] } },
  ],
}))
</script>
