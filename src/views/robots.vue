<template>
  <div>
    <div class="page-head">
      <div><h2>机器人设备</h2><p>清洁机器人租售：运行状态、清扫面积、电量、维保计划与停机记录</p></div>
      <el-button type="primary">新增设备</el-button>
    </div>
    <div class="grid kpis k5">
      <div class="card kpi" v-for="k in kpis" :key="k.l"><div class="label">{{ k.l }}</div><div class="value" :style="{ color: k.c }">{{ k.v }}<small>{{ k.u }}</small></div><div class="delta">{{ k.d }}</div></div>
    </div>
    <div class="robot-grid mb">
      <div class="robot" v-for="r in robots" :key="r.id">
        <div class="hd">
          <div><div class="nm">{{ r.id }} · {{ r.model }}</div><div class="muted" style="font-size:12px">{{ r.site }} · {{ r.mode }}</div></div>
          <el-tag size="small" :type="st(r.status)">{{ r.status }}</el-tag>
        </div>
        <div style="display:flex;align-items:center;gap:10px"><span class="muted" style="font-size:12px;width:32px">电量</span><el-progress :percentage="r.battery" :color="r.battery < 25 ? '#e5484d' : '#0f9d6e'" style="flex:1" /></div>
        <div class="meta">
          <span>今日清扫 <b>{{ r.area }} ㎡</b></span>
          <span>运行时长 <b>{{ r.hours }} h</b></span>
          <span>下次维保 <b>{{ r.next }}</b></span>
          <span>本月停机 <b :style="{ color: r.down > 3 ? '#e5484d' : '' }">{{ r.down }} h</b></span>
        </div>
      </div>
    </div>
    <div class="grid two">
      <div class="card"><h3>近 7 日清扫面积与运行时长</h3><div ref="trend" class="chart sm"></div></div>
      <div class="card">
        <h3>维保 / 停机记录</h3>
        <el-table :data="logs" size="small">
          <el-table-column prop="date" label="日期" width="70" />
          <el-table-column prop="id" label="设备" width="60" />
          <el-table-column prop="type" label="类型" width="80" />
          <el-table-column prop="desc" label="说明" />
          <el-table-column prop="cost" label="费用" width="80" align="right" />
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useChart } from '../useChart'
const kpis = [
  { l: '设备总数', v: 14, u: '台', d: '租赁 11 · 售出维保 3' },
  { l: '运行中', v: 9, u: '台', d: '待机 3 · 充电 1 · 故障 1' },
  { l: '今日清扫面积', v: '38,600', u: '㎡', d: '相当于节省人工 6 人次' },
  { l: '本月停机时长', v: '21.5', u: '小时', d: '设备可用率 97.8%' },
  { l: '维保到期提醒', v: 2, u: '台', d: 'R-03、R-07', c: '#f59e0b' },
]
const robots = [
  { id: 'R-01', model: '室内洗地机器人', site: '樟实集团 1 号楼', mode: '租赁', status: '运行中', battery: 76, area: '4,820', hours: 6.5, next: '01-15', down: 0.5 },
  { id: 'R-02', model: '室内洗地机器人', site: '樟实集团 2 号楼', mode: '租赁', status: '运行中', battery: 64, area: '4,350', hours: 6.0, next: '01-15', down: 0 },
  { id: 'R-03', model: '吸尘机器人', site: '写字楼 A 座', mode: '租赁', status: '待机', battery: 92, area: '2,960', hours: 4.2, next: '12-31', down: 1.0 },
  { id: 'R-05', model: '室外清扫机器人', site: '园区主干道', mode: '租赁', status: '运行中', battery: 48, area: '9,700', hours: 7.1, next: '01-20', down: 2.0 },
  { id: 'R-07', model: '室外清扫机器人', site: '市政广场', mode: '售出', status: '故障', battery: 18, area: '1,240', hours: 1.3, next: '12-30', down: 9.5 },
  { id: 'R-09', model: '室内洗地机器人', site: '商贸广场', mode: '租赁', status: '充电中', battery: 35, area: '3,680', hours: 5.4, next: '01-08', down: 0.5 },
]
const st = (s) => ({ 运行中: 'success', 待机: 'info', 充电中: 'primary', 故障: 'danger' }[s])
const logs = [
  { date: '12-30', id: 'R-07', type: '故障停机', desc: '故障码 E12 边刷电机异常，已派工程师', cost: '—' },
  { date: '12-27', id: 'R-05', type: '定期保养', desc: '更换滚刷、滤网', cost: '¥ 680' },
  { date: '12-22', id: 'R-03', type: '停机', desc: '客户场地施工暂停使用 1 小时', cost: '—' },
  { date: '12-18', id: 'R-01', type: '定期保养', desc: '电池检测、传感器清洁', cost: '¥ 320' },
  { date: '12-12', id: 'R-09', type: '维修', desc: '污水箱密封圈更换', cost: '¥ 150' },
]
const trend = ref()
useChart(trend, () => ({
  tooltip: { trigger: 'axis' }, legend: { top: 0 }, grid: { left: 50, right: 40, top: 36, bottom: 30 },
  xAxis: { type: 'category', data: ['12-24', '12-25', '12-26', '12-27', '12-28', '12-29', '12-30'] },
  yAxis: [{ type: 'value', name: '㎡' }, { type: 'value', name: '小时' }],
  series: [
    { name: '清扫面积', type: 'bar', data: [41200, 39800, 42500, 37900, 43600, 40100, 38600], itemStyle: { color: '#0f9d6e', borderRadius: [4, 4, 0, 0] } },
    { name: '运行时长', type: 'line', yAxisIndex: 1, smooth: true, data: [68, 65, 70, 62, 72, 66, 61], itemStyle: { color: '#2f7cf6' } },
  ],
}))
</script>
