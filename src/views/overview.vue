<template>
  <div>
    <div class="page-head">
      <div><h2>工作台总览</h2><p>樟木头及周边项目 · 今日运营态势一屏掌握</p></div>
      <span class="muted">数据截至 2026-12-30 16:47</span>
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
      <div class="card"><h3>各项目人员到岗率 <span class="sub">今日</span></h3><div ref="att" class="chart" style="height:300px"></div></div>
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
import { projects, totals as T, orders, todayOrders, orderDays, vehicles, vehicleOnline, robots, sum, n, wan, pct } from '../data'
const late = todayOrders.find((o) => o.overdue && o.status !== '已闭环') || todayOrders.find((o) => o.overdue)
const kpis = [
  { label: '在管项目', value: T.projects, unit: '个', delta: '覆盖六大业务板块', icon: 'OfficeBuilding', color: '#0f9d6e' },
  { label: '今日在岗人员', value: T.actual, unit: '/ ' + T.contract, delta: '到岗率 ' + pct(T.actual, T.contract) + '%（含替班）', cls: 'up', icon: 'User', color: '#2f7cf6' },
  { label: '今日工单', value: todayOrders.length, unit: '单', delta: '已闭环 ' + todayOrders.filter(o=>o.status==='已闭环').length + ' · 超时 ' + todayOrders.filter(o=>o.overdue).length, cls: 'down', icon: 'Tickets', color: '#f59e0b' },
  { label: '作业车辆在线', value: vehicleOnline, unit: '/ ' + vehicles.length, delta: '离线 ' + vehicles.filter(v=>v.status==='离线').length + ' · 维修 ' + vehicles.filter(v=>v.status==='维修').length, icon: 'Van', color: '#14b8a6' },
  { label: '清洁机器人', value: robots.filter(r=>r.status!=='故障').length, unit: '/ ' + robots.length + ' 台可用', delta: '今日清扫 ' + n(sum(robots,'areaN')) + ' ㎡', icon: 'Cpu', color: '#8b5cf6' },
  { label: '本月回款率', value: pct(T.got, T.income), unit: '%', delta: '逾期应收 ' + wan(T.overdue) + ' 万', cls: 'down', icon: 'Wallet', color: '#e5484d' },
]
const alerts = [
  { t: orders[0].desc.slice(0, 26) + '……待派单', time: orders[0].created, type: 'warning' },
  { t: late.id + ' ' + late.road + late.type + '，超时 ' + late.over + '，已升级至' + late.escalate, time: late.created, type: 'danger' },
  { t: '樟实集团保洁项目：2 人请假，已安排 1 人替班，另 1 人待替班确认', time: '12-30 09:17', type: 'warning' },
  { t: '清扫机器人 R-07 报故障码 E12（边刷电机异常），已转维保', time: '12-30 09:08', type: 'warning' },
  { t: '绿化地块 B-03（柏峰路分车带）修剪已逾期，待安排补做', time: '12-30 08:26', type: 'primary' },
  { t: '某物流仓储客户 C 的 12 月派遣对账单待客户确认', time: '12-29 17:38', type: 'info' },
]
const proj = projects.map(p => ({ name: p.short, margin: pct(p.profit,p.income)+'%', recv: p.rs }))
const bizNames = ['清洁保洁','市政环卫','劳务派遣','物业管理','园林绿化','机器人租售']
const trend = ref(), pie = ref(), att = ref()
useChart(trend, () => ({
  color: palette, tooltip: { trigger: 'axis' }, legend: { top: 0 }, grid: { left: 40, right: 20, top: 36, bottom: 30 },
  xAxis: { type: 'category', data: orderDays.map(d=>d.label) },
  yAxis: { type: 'value', minInterval: 1 },
  series: [
    { name: '新增', type: 'bar', barWidth: 14, data: orderDays.map(d=>d.total), itemStyle: { borderRadius: [4,4,0,0] } },
    { name: '闭环', type: 'line', smooth: true, data: orderDays.map(d=>d.closed) },
    { name: '超时', type: 'line', smooth: true, data: orderDays.map(d=>d.overdue) },
  ],
}))
useChart(pie, () => ({
  color: palette, tooltip: { trigger: 'item', formatter: (x)=>x.name+'：'+wan(x.value)+' 万元（'+x.percent+'%）' }, legend: { bottom: 0 },
  series: [{ type: 'pie', radius: ['45%', '67%'], center: ['50%', '44%'], label: { show: false },
    data: bizNames.map(b=>({name:b,value:sum(projects.filter(p=>p.biz===b),'income')})) }],
}))
const rp = [...projects].reverse()
useChart(att, () => ({
  color: ['#0f9d6e'], grid: { left: 86, right: 48, top: 10, bottom: 24 },
  xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
  yAxis: { type: 'category', data: rp.map(p=>p.short) },
  series: [{ type: 'bar', barWidth: 12, data: rp.map(p=>Number(pct(p.actual,p.contract))), label: { show: true, position: 'right', formatter: '{c}%' }, itemStyle: { borderRadius: 6 } }],
}))
</script>
