<template>
  <div>
    <div class="page-head">
      <div><h2>物业报修</h2><p>业主 / 租户报修 → 派工 → 维修 → 回访评价，服务全程可追溯</p></div>
      <el-button type="primary">登记报修</el-button>
    </div>
    <div class="grid kpis k5">
      <div class="card kpi" v-for="k in kpis" :key="k.l"><div class="label">{{ k.l }}</div><div class="value" :style="{ color: k.c }">{{ k.v }}<small>{{ k.u }}</small></div><div class="delta">{{ k.d }}</div></div>
    </div>
    <div class="grid two">
      <div class="card"><h3>报修类型分布 <span class="sub">本月</span></h3><div ref="pie" class="chart sm"></div></div>
      <div class="card">
        <h3>回访满意度 <span class="sub">近 30 天</span></h3>
        <div style="text-align:center;padding:6px 0 10px"><el-rate :model-value="4.7" disabled show-score score-template="{value} 分" /></div>
        <div v-for="s in sats" :key="s.l" style="display:flex;align-items:center;gap:10px;margin:8px 0">
          <span style="width:60px;font-size:12px" class="muted">{{ s.l }}</span><el-progress :percentage="s.v" :color="s.c" style="flex:1" />
        </div>
      </div>
    </div>
    <div class="card">
      <h3>报修工单</h3>
      <el-table :data="list" :row-class-name="({ row }) => (row.overdue ? 'row-overdue' : '')">
        <el-table-column prop="id" label="报修单号" width="150" />
        <el-table-column prop="place" label="位置" min-width="160" />
        <el-table-column prop="type" label="类型" width="100" />
        <el-table-column prop="desc" label="问题描述" min-width="180" />
        <el-table-column prop="worker" label="维修人员" width="90" />
        <el-table-column prop="time" label="报修时间" width="110" />
        <el-table-column label="状态" width="90"><template #default="{ row }"><el-tag size="small" :type="st(row.status)">{{ row.status }}</el-tag></template></el-table-column>
        <el-table-column label="回访" width="150"><template #default="{ row }"><el-rate v-if="row.score" :model-value="row.score" disabled size="small" /><span v-else class="muted">{{ row.status === '已完成' ? '待回访' : '—' }}</span></template></el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useChart, palette } from '../useChart'
const kpis = [
  { l: '本月报修', v: 186, u: '单', d: '3 个物业项目' },
  { l: '已完成', v: 171, u: '单', d: '完成率 91.9%' },
  { l: '超时未处理', v: 3, u: '单', d: '已提醒工程主管', c: '#e5484d' },
  { l: '回访率', v: '94.2', u: '%', d: '已回访 161 单' },
  { l: '平均响应', v: 18, u: '分钟', d: '平均修复 3.2 小时' },
]
const sats = [
  { l: '非常满意', v: 72, c: '#0f9d6e' }, { l: '满意', v: 21, c: '#2f7cf6' }, { l: '一般', v: 5, c: '#f59e0b' }, { l: '不满意', v: 2, c: '#e5484d' },
]
const list = [
  { id: 'WY-20261230-021', place: '写字楼 A 座 12 层', type: '水电维修', desc: '茶水间水龙头漏水', worker: '维修 W02', time: '12-30 09:12', status: '维修中', score: 0 },
  { id: 'WY-20261230-020', place: '写字楼 B 座 大堂', type: '门禁', desc: '门禁刷卡无响应', worker: '维修 W01', time: '12-30 08:40', status: '已完成', score: 5 },
  { id: 'WY-20261229-019', place: '小区 3 栋 2 单元', type: '照明', desc: '楼道灯不亮', worker: '维修 W03', time: '12-29 19:05', status: '已完成', score: 4 },
  { id: 'WY-20261229-018', place: '园区 地下车库 B2', type: '排水', desc: '地漏堵塞积水', worker: '维修 W02', time: '12-29 14:22', status: '已完成', score: 0 },
  { id: 'WY-20261229-017', place: '写字楼 A 座 8 层', type: '空调', desc: '空调不制冷', worker: '—', time: '12-29 10:30', status: '待派工', score: 0, overdue: true },
  { id: 'WY-20261228-016', place: '小区 1 栋 电梯', type: '电梯', desc: '电梯运行有异响', worker: '外协电梯公司', time: '12-28 16:48', status: '已完成', score: 5 },
  { id: 'WY-20261228-015', place: '园区 公共洗手间', type: '水电维修', desc: '感应龙头失灵', worker: '维修 W01', time: '12-28 11:10', status: '已完成', score: 3 },
]
const st = (s) => ({ 待派工: 'danger', 维修中: 'warning', 已完成: 'success' }[s])
const pie = ref()
useChart(pie, () => ({
  color: palette, tooltip: { trigger: 'item' }, legend: { orient: 'vertical', right: 10, top: 'middle' },
  series: [{ type: 'pie', radius: ['40%', '68%'], center: ['38%', '50%'], label: { formatter: '{d}%' }, data: [
    { name: '水电维修', value: 62 }, { name: '照明', value: 34 }, { name: '门禁', value: 22 }, { name: '空调', value: 28 }, { name: '排水', value: 19 }, { name: '电梯', value: 12 }, { name: '其他', value: 9 }] }],
}))
</script>
