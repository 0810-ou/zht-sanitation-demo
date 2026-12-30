<template>
  <div>
    <div class="page-head">
      <div><h2>劳务派遣对账</h2><p>派遣员工考勤、工资核算与客户结算对账，差异一目了然</p></div>
      <div><el-date-picker v-model="month" type="month" size="default" style="width:140px" /><el-button type="primary" style="margin-left:8px">生成对账单</el-button></div>
    </div>
    <div class="grid kpis k5">
      <div class="card kpi" v-for="k in kpis" :key="k.l"><div class="label">{{ k.l }}</div><div class="value" :style="{ color: k.c }">{{ k.v }}<small>{{ k.u }}</small></div><div class="delta">{{ k.d }}</div></div>
    </div>
    <div class="card mb">
      <h3>客户结算对账 <span class="sub">2026 年 12 月</span></h3>
      <el-table :data="clients" show-summary :summary-method="summary">
        <el-table-column prop="client" label="用工客户" min-width="150" />
        <el-table-column prop="heads" label="派遣人数" width="90" align="center" />
        <el-table-column prop="hours" label="客户确认工时" width="110" align="right" />
        <el-table-column prop="price" label="结算单价" width="100" align="right" />
        <el-table-column prop="settle" label="应结算金额" width="120" align="right" />
        <el-table-column prop="wage" label="员工工资成本" width="120" align="right" />
        <el-table-column prop="profit" label="服务毛利" width="110" align="right" />
        <el-table-column label="差异" width="110" align="right"><template #default="{ row }"><span :style="{ color: row.diff ? '#e5484d' : '#0f9d6e' }">{{ row.diff ? row.diff : '一致' }}</span></template></el-table-column>
        <el-table-column label="对账状态" width="100"><template #default="{ row }"><el-tag size="small" :type="row.st === '已确认' ? 'success' : row.st === '有差异' ? 'danger' : 'warning'">{{ row.st }}</el-tag></template></el-table-column>
      </el-table>
    </div>
    <div class="grid" style="grid-template-columns: 3fr 2fr">
      <div class="card">
        <h3>派遣员工考勤与工资明细 <span class="sub">客户：某电子科技（东莞）</span></h3>
        <el-table :data="emps" size="small">
          <el-table-column prop="no" label="员工编号" width="90" />
          <el-table-column prop="name" label="姓名" width="70" />
          <el-table-column prop="days" label="出勤天数" width="80" align="center" />
          <el-table-column prop="hours" label="正常工时" width="80" align="right" />
          <el-table-column prop="ot" label="加班工时" width="80" align="right" />
          <el-table-column prop="clientH" label="客户确认" width="80" align="right" />
          <el-table-column prop="wage" label="应发工资" width="90" align="right" />
          <el-table-column label="核对"><template #default="{ row }"><el-tag size="small" :type="row.hours + row.ot === row.clientH ? 'success' : 'danger'">{{ row.hours + row.ot === row.clientH ? '一致' : '差 ' + (row.hours + row.ot - row.clientH) + ' 小时' }}</el-tag></template></el-table-column>
        </el-table>
      </div>
      <div class="card"><h3>近 6 个月派遣结算与工资 <span class="sub">万元</span></h3><div ref="trend" class="chart"></div></div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useChart } from '../useChart'
const month = ref(new Date(2026, 11, 1))
const kpis = [
  { l: '派遣员工', v: 312, u: '人', d: '分布在 9 家用工客户' },
  { l: '本月客户结算', v: '128.6', u: '万元', d: '已确认 96.4 万' },
  { l: '本月工资支出', v: '104.2', u: '万元', d: '含社保、加班费' },
  { l: '派遣毛利', v: '24.4', u: '万元', d: '毛利率 19.0%' },
  { l: '对账差异', v: 3, u: '笔', d: '合计差异 6,420 元', c: '#e5484d' },
]
const clients = [
  { client: '某电子科技（东莞）', heads: 68, hours: '13,420', price: '26 元/时', settle: '¥ 348,920', wage: '¥ 281,300', profit: '¥ 67,620', diff: '', st: '已确认' },
  { client: '某精密制造', heads: 52, hours: '10,180', price: '25 元/时', settle: '¥ 254,500', wage: '¥ 209,800', profit: '¥ 44,700', diff: '-¥ 3,150', st: '有差异' },
  { client: '某物流仓储园', heads: 41, hours: '8,360', price: '24 元/时', settle: '¥ 200,640', wage: '¥ 166,900', profit: '¥ 33,740', diff: '', st: '待确认' },
  { client: '某食品加工厂', heads: 36, hours: '7,020', price: '24 元/时', settle: '¥ 168,480', wage: '¥ 139,200', profit: '¥ 29,280', diff: '-¥ 2,040', st: '有差异' },
  { client: '某五金制品', heads: 29, hours: '5,640', price: '25 元/时', settle: '¥ 141,000', wage: '¥ 113,500', profit: '¥ 27,500', diff: '', st: '已确认' },
  { client: '某商贸广场', heads: 24, hours: '4,520', price: '23 元/时', settle: '¥ 103,960', wage: '¥ 84,100', profit: '¥ 19,860', diff: '-¥ 1,230', st: '有差异' },
]
const summary = ({ columns }) => columns.map((c, i) => (i === 0 ? '合计' : { 1: '250', 4: '¥ 1,217,500', 5: '¥ 994,800', 6: '¥ 222,700', 7: '-¥ 6,420' }[i] || ''))
const emps = [
  { no: 'PQ-0101', name: '员工甲', days: 26, hours: 208, ot: 32, clientH: 240, wage: '¥ 5,860' },
  { no: 'PQ-0102', name: '员工乙', days: 25, hours: 200, ot: 28, clientH: 228, wage: '¥ 5,540' },
  { no: 'PQ-0103', name: '员工丙', days: 26, hours: 208, ot: 40, clientH: 248, wage: '¥ 6,120' },
  { no: 'PQ-0104', name: '员工丁', days: 24, hours: 192, ot: 20, clientH: 212, wage: '¥ 5,180' },
  { no: 'PQ-0105', name: '员工戊', days: 26, hours: 208, ot: 36, clientH: 244, wage: '¥ 5,980' },
  { no: 'PQ-0106', name: '员工己', days: 22, hours: 176, ot: 12, clientH: 188, wage: '¥ 4,620' },
]
const trend = ref()
useChart(trend, () => ({
  tooltip: { trigger: 'axis' }, legend: { top: 0 }, grid: { left: 40, right: 20, top: 36, bottom: 30 },
  xAxis: { type: 'category', data: ['7月', '8月', '9月', '10月', '11月', '12月'] }, yAxis: { type: 'value' },
  series: [
    { name: '客户结算', type: 'bar', data: [112.4, 118.0, 121.3, 125.6, 124.1, 128.6], itemStyle: { color: '#0f9d6e', borderRadius: [4, 4, 0, 0] } },
    { name: '工资支出', type: 'bar', data: [92.1, 95.8, 98.0, 101.2, 100.5, 104.2], itemStyle: { color: '#2f7cf6', borderRadius: [4, 4, 0, 0] } },
    { name: '毛利', type: 'line', smooth: true, data: [20.3, 22.2, 23.3, 24.4, 23.6, 24.4], itemStyle: { color: '#f59e0b' } },
  ],
}))
</script>
