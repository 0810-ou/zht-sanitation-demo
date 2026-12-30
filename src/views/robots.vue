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
    <div class="grid two" style="grid-template-columns:1.2fr .8fr">
      <div class="card"><h3>近 7 日清扫面积与运行时长</h3><div ref="trend" class="chart sm"></div></div>
      <div class="card">
        <h3>维保 / 停机记录</h3>
        <el-table :data="logs" size="small">
          <el-table-column prop="date" label="时间" width="100" />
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
import { robots, sum, n, pct } from '../data'
const c=s=>robots.filter(r=>r.status===s).length
const downtime=Number(sum(robots,'down').toFixed(1))
const due=robots.filter(r=>['12-30','12-31'].includes(r.next))
const kpis=[
 {l:'设备总数',v:robots.length,u:'台',d:'租赁 '+robots.filter(r=>r.mode==='租赁').length+' · 自用 '+robots.filter(r=>r.mode==='项目自用').length+' · 售出维保 '+robots.filter(r=>r.mode==='售出维保').length},
 {l:'运行中',v:c('运行中'),u:'台',d:'待机 '+c('待机')+' · 充电 '+c('充电中')+' · 故障 '+c('故障')},
 {l:'今日清扫面积',v:n(sum(robots,'areaN')),u:'㎡',d:'今日累计运行 '+sum(robots,'hours').toFixed(1)+' 小时'},
 {l:'本月停机时长',v:downtime,u:'小时',d:'按每日计划 8 小时计，可用率 '+pct(robots.length*30*8-downtime,robots.length*30*8)+'%'},
 {l:'维保到期提醒',v:due.length,u:'台',d:due.map(r=>r.id).join('、'),c:'#d98206'},
]
const st=(s)=>({'运行中':'success','待机':'info','充电中':'primary','故障':'danger'}[s])
const logs=[
 {date:'12-30 09:08',id:'R-07',type:'故障停机',desc:'故障码 E12，边刷电机异常，已派工程师',cost:'—'},
 {date:'12-28 16:37',id:'R-05',type:'定期保养',desc:'更换滚刷、滤网',cost:'¥ 676'},
 {date:'12-26 11:14',id:'R-03',type:'停机',desc:'现场地面施工，暂停作业 1.2 小时',cost:'—'},
 {date:'12-26 08:52',id:'R-09',type:'维修',desc:'污水箱密封圈老化更换',cost:'¥ 143'},
 {date:'12-25 17:21',id:'R-01',type:'停机',desc:'吸水扒缠绕塑料膜，现场清理后恢复',cost:'—'},
]
const factors=[1.087,1.024,.936,1.113,1.046,.972,1]
const trend=ref()
useChart(trend,()=>({
 tooltip:{trigger:'axis'},legend:{top:0},grid:{left:50,right:40,top:36,bottom:30},
 xAxis:{type:'category',data:['12-24','12-25','12-26','12-27','12-28','12-29','12-30']},
 yAxis:[{type:'value',name:'㎡'},{type:'value',name:'小时'}],
 series:[
 {name:'清扫面积',type:'bar',data:factors.map(f=>Math.round(sum(robots,'areaN')*f)),itemStyle:{color:'#0f9d6e',borderRadius:[4,4,0,0]}},
 {name:'运行时长',type:'line',yAxisIndex:1,smooth:true,data:factors.map((f,i)=>Number((sum(robots,'hours')*f+[0.3,-0.4,.2,.1,-.3,.4,0][i]).toFixed(1))),itemStyle:{color:'#2f7cf6'}}
 ]
}))
</script>
