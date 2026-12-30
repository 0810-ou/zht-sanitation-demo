<template>
  <div>
    <div class="page-head">
      <div><h2>项目经营</h2><p>项目月度收入、成本、毛利与回款 · 重点：樟实保洁项目</p></div>
      <el-button type="primary">导出经营月报</el-button>
    </div>
    <div class="card mb" style="background: linear-gradient(120deg,#0b6b4d,#0f9d6e 60%,#2fd39a); color:#fff; display:flex; justify-content:space-between; align-items:center">
      <div>
        <div style="font-size:13px;opacity:.85">重点项目</div>
        <div style="font-size:22px;font-weight:700;margin:4px 0">樟实集团保洁项目</div>
        <div style="opacity:.9">合同金额 <b style="font-size:20px">¥ 4,188,384</b> · 清洁保洁 · 服务期 12 个月</div>
      </div>
      <div style="display:flex;gap:28px;text-align:right">
        <div v-for="s in head" :key="s.l"><div style="font-size:12px;opacity:.85">{{ s.l }}</div><div style="font-size:22px;font-weight:700">{{ s.v }}</div></div>
      </div>
    </div>
    <div class="grid kpis k5">
      <div class="card kpi" v-for="k in kpis" :key="k.l"><div class="label">{{ k.l }}</div><div class="value" :style="{ color: k.c }">{{ k.v }}<small>{{ k.u }}</small></div><div class="delta">{{ k.d }}</div></div>
    </div>
    <div class="grid two">
      <div class="card"><h3>樟实保洁项目月度收入 / 成本 / 毛利 <span class="sub">万元</span></h3><div ref="trend" class="chart"></div></div>
      <div class="card"><h3>本月成本构成 <span class="sub">樟实保洁项目</span></h3><div ref="pie" class="chart"></div></div>
    </div>
    <div class="card">
      <h3>各项目经营明细 <span class="sub">2026 年 12 月</span></h3>
      <el-table :data="rows" show-summary :summary-method="summary">
        <el-table-column prop="name" label="项目" min-width="160" />
        <el-table-column prop="biz" label="业务板块" width="100" />
        <el-table-column prop="income" label="本月收入" width="110" align="right" />
        <el-table-column prop="labor" label="人工成本" width="110" align="right" />
        <el-table-column prop="other" label="物料/其他" width="110" align="right" />
        <el-table-column prop="profit" label="毛利" width="100" align="right" />
        <el-table-column prop="margin" label="毛利率" width="80" align="right" />
        <el-table-column prop="due" label="应收" width="110" align="right" />
        <el-table-column prop="got" label="已回款" width="110" align="right" />
        <el-table-column label="回款状态" width="100"><template #default="{ row }"><el-tag size="small" :type="row.rs === '已回款' ? 'success' : row.rs === '逾期' ? 'danger' : 'warning'">{{ row.rs }}</el-tag></template></el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useChart, palette } from '../useChart'
const head = [
  { l: '累计确认收入', v: '¥ 279.2 万' }, { l: '累计毛利', v: '¥ 52.6 万' }, { l: '累计回款率', v: '91.4%' },
]
const kpis = [
  { l: '本月收入（全部项目）', v: '486.3', u: '万元', d: '环比 +3.1%' },
  { l: '本月成本', v: '398.7', u: '万元', d: '人工占比 74%' },
  { l: '本月毛利', v: '87.6', u: '万元', d: '综合毛利率 18.0%' },
  { l: '本月应收回款率', v: '86.2', u: '%', d: '已回款 419.2 万' },
  { l: '逾期应收', v: '41.8', u: '万元', d: '涉及 3 个项目', c: '#e5484d' },
]
const rows = [
  { name: '樟实集团保洁项目', biz: '清洁保洁', income: '34.90', labor: '23.10', other: '5.31', profit: '6.49', margin: '18.6%', due: '34.90', got: '34.90', rs: '已回款' },
  { name: '市政道路清扫一标', biz: '市政环卫', income: '96.40', labor: '68.20', other: '14.50', profit: '13.70', margin: '14.2%', due: '96.40', got: '70.00', rs: '部分回款' },
  { name: '园区绿化养护', biz: '园林绿化', income: '28.60', labor: '17.40', other: '4.80', profit: '6.40', margin: '22.4%', due: '28.60', got: '28.60', rs: '已回款' },
  { name: '派遣驻厂（合计）', biz: '劳务派遣', income: '128.60', labor: '104.20', other: '0.00', profit: '24.40', margin: '19.0%', due: '128.60', got: '112.30', rs: '部分回款' },
  { name: '写字楼物业', biz: '物业管理', income: '42.30', labor: '27.60', other: '7.55', profit: '7.15', margin: '16.9%', due: '42.30', got: '21.00', rs: '逾期' },
  { name: '机器人租赁', biz: '机器人租售', income: '15.80', labor: '3.20', other: '7.62', profit: '4.98', margin: '31.5%', due: '15.80', got: '15.80', rs: '已回款' },
]
const summary = ({ columns }) => columns.map((c, i) => (i === 0 ? '合计（示例项目）' : { 2: '346.60', 3: '243.70', 4: '39.78', 5: '63.12', 6: '18.2%', 7: '346.60', 8: '282.60' }[i] || ''))
const trend = ref(), pie = ref()
useChart(trend, () => ({
  tooltip: { trigger: 'axis' }, legend: { top: 0 }, grid: { left: 40, right: 20, top: 36, bottom: 30 },
  xAxis: { type: 'category', data: ['6月', '7月', '8月', '9月', '10月', '11月', '12月'] }, yAxis: { type: 'value' },
  series: [
    { name: '收入', type: 'bar', data: [34.9, 34.9, 34.9, 34.9, 34.9, 34.9, 34.9], itemStyle: { color: '#0f9d6e', borderRadius: [4, 4, 0, 0] } },
    { name: '成本', type: 'bar', data: [29.1, 28.6, 28.9, 29.4, 28.2, 28.0, 28.41], itemStyle: { color: '#c9d6d1', borderRadius: [4, 4, 0, 0] } },
    { name: '毛利', type: 'line', smooth: true, data: [5.8, 6.3, 6.0, 5.5, 6.7, 6.9, 6.49], itemStyle: { color: '#f59e0b' } },
  ],
}))
useChart(pie, () => ({
  color: palette, tooltip: { trigger: 'item', formatter: '{b}: {c} 万元 ({d}%)' }, legend: { bottom: 0 },
  series: [{ type: 'pie', radius: ['42%', '68%'], center: ['50%', '44%'], label: { formatter: '{b}\n{d}%' }, data: [
    { name: '人工成本', value: 23.1 }, { name: '清洁物料', value: 2.46 }, { name: '设备折旧', value: 1.35 }, { name: '管理费用', value: 1.5 }] }],
}))
</script>
