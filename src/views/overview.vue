<template>
  <div>
    <div class="page-head">
      <div><h2>工作台总览</h2><p>樟木头及周边项目 · 今日运营态势一屏掌握</p></div>
      <el-radio-group v-model="range" size="small"><el-radio-button value="d">今日</el-radio-button><el-radio-button value="w">本周</el-radio-button><el-radio-button value="m">本月</el-radio-button></el-radio-group>
    </div>
    <div class="grid kpis k6">
      <div class="card kpi" v-for="k in kpis" :key="k.label">
        <div class="label">{{ k.label }}</div>
        <div class="value">{{ k.value }}<small>{{ k.unit }}</small></div>
        <div class="delta" :class="k.cls">{{ k.delta }}</div>
        <div class="ico" :style="{ background: k.color }"><el-icon><component :is="k.icon" /></el-icon></div>
      </div>
    </div>
    <div class="grid two">
      <div class="card"><h3>近 7 日工单趋势 <span class="sub">新增 / 闭环 / 超时</span></h3><div ref="trend" class="chart"></div></div>
      <div class="card"><h3>六大业务板块收入占比 <span class="sub">本月</span></h3><div ref="pie" class="chart"></div></div>
    </div>
    <div class="grid three">
      <div class="card">
        <h3>待办与预警</h3>
        <el-timeline style="padding-left: 4px">
          <el-timeline-item v-for="a in alerts" :key="a.t" :type="a.type" :timestamp="a.time">{{ a.t }}</el-timeline-item>
        </el-timeline>
      </div>
      <div class="card"><h3>各项目人员到岗率 <span class="sub">今日</span></h3><div ref="att" class="chart sm"></div></div>
      <div class="card">
        <h3>项目经营速览 <span class="sub">本月</span></h3>
        <el-table :data="proj" size="small">
          <el-table-column prop="name" label="项目" min-width="110" />
          <el-table-column prop="margin" label="毛利率" width="70" />
          <el-table-column prop="recv" label="回款" width="80" />
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useChart, palette } from '../useChart'
const range = ref('d')
const kpis = [
  { label: '在管项目', value: 18, unit: '个', delta: '六大板块全覆盖', icon: 'OfficeBuilding', color: '#0f9d6e' },
  { label: '今日在岗人员', value: 426, unit: '/ 451', delta: '到岗率 94.5%', cls: 'up', icon: 'User', color: '#2f7cf6' },
  { label: '今日工单', value: 63, unit: '单', delta: '已闭环 51 · 超时 4', cls: 'down', icon: 'Tickets', color: '#f59e0b' },
  { label: '作业车辆在线', value: 27, unit: '/ 31', delta: '离线 2 · 维修 2', icon: 'Van', color: '#14b8a6' },
  { label: '机器人运行', value: 12, unit: '/ 14 台', delta: '今日清扫 38,600 ㎡', icon: 'Cpu', color: '#8b5cf6' },
  { label: '本月回款率', value: '86.2', unit: '%', delta: '逾期应收 41.8 万', cls: 'down', icon: 'Wallet', color: '#e5484d' },
]
const alerts = [
  { t: 'GD-20261230-017 樟木头大道垃圾堆积超时 46 分钟，已升级至项目主管', time: '10:42', type: 'danger' },
  { t: '樟实保洁项目 夜班缺岗 2 人，已安排替班人员 3 名', time: '09:15', type: 'warning' },
  { t: 'B-03 地块 修剪周期到期，待派养护任务', time: '08:50', type: 'primary' },
  { t: '清扫机器人 R-07 电量低并报故障码 E12，已转维保', time: '08:12', type: 'warning' },
  { t: '派遣客户「某电子厂」11 月对账单待客户确认', time: '昨日', type: 'info' },
]
const proj = [
  { name: '樟实保洁项目', margin: '18.6%', recv: '已回款' },
  { name: '市政道路清扫一标', margin: '14.2%', recv: '部分' },
  { name: '园区绿化养护', margin: '22.4%', recv: '已回款' },
  { name: '写字楼物业', margin: '16.9%', recv: '逾期' },
  { name: '机器人租赁', margin: '31.5%', recv: '已回款' },
]
const trend = ref(), pie = ref(), att = ref()
useChart(trend, () => ({
  color: palette, tooltip: { trigger: 'axis' }, legend: { top: 0 }, grid: { left: 40, right: 20, top: 36, bottom: 30 },
  xAxis: { type: 'category', data: ['12-24', '12-25', '12-26', '12-27', '12-28', '12-29', '12-30'] },
  yAxis: { type: 'value' },
  series: [
    { name: '新增', type: 'bar', barWidth: 14, data: [58, 62, 55, 70, 66, 61, 63], itemStyle: { borderRadius: [4, 4, 0, 0] } },
    { name: '闭环', type: 'line', smooth: true, data: [55, 60, 52, 64, 63, 58, 51] },
    { name: '超时', type: 'line', smooth: true, data: [3, 2, 4, 6, 3, 2, 4] },
  ],
}))
useChart(pie, () => ({
  color: palette, tooltip: { trigger: 'item', formatter: '{b}: {d}%' }, legend: { bottom: 0 },
  series: [{ type: 'pie', radius: ['45%', '70%'], center: ['50%', '45%'], label: { formatter: '{b}\n{d}%' },
    data: [{ name: '清洁保洁', value: 35 }, { name: '市政环卫', value: 24 }, { name: '劳务派遣', value: 16 }, { name: '物业管理', value: 11 }, { name: '园林绿化', value: 9 }, { name: '机器人租售', value: 5 }] }],
}))
useChart(att, () => ({
  color: ['#0f9d6e'], grid: { left: 100, right: 30, top: 10, bottom: 24 },
  xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
  yAxis: { type: 'category', data: ['机器人运维', '写字楼物业', '园区绿化', '派遣驻厂', '市政一标', '樟实保洁'] },
  series: [{ type: 'bar', barWidth: 12, data: [100, 92, 96, 93, 95, 94], label: { show: true, position: 'right', formatter: '{c}%' }, itemStyle: { borderRadius: 6 } }],
}))
</script>
