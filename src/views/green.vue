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
        <h3>地块养护状态 <span class="sub">某绿化养护项目 A</span></h3>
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
        <el-table-column prop="plot" label="地块" min-width="200" />
        <el-table-column prop="plant" label="主要植物" />
        <el-table-column prop="task" label="养护内容" width="110" />
        <el-table-column prop="cycle" label="周期" width="90" />
        <el-table-column prop="last" label="上次完成" width="110" />
        <el-table-column prop="next" label="下次计划" width="110" />
        <el-table-column prop="owner" label="责任班组" width="100" />
        <el-table-column label="状态" width="100"><template #default="{ row }"><el-tag size="small" :type="tagType(row.state)">{{ row.state }}</el-tag></template></el-table-column>
      </el-table>
    </div>
    <div class="card" style="margin-top:16px">
      <h3>供应商库信息</h3>
      <p class="muted" style="margin:0">东进生态绿化保洁供应商库：2026-10-19 公示入围。此处仅作资格记录，上方养护地块属于匿名示例项目。</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useChart } from '../useChart'
import { n } from '../data'
const raw=[
 ['A-01','圩镇广场路绿带',4386,'2026-12-26',11,'浙江红花、时花','修剪整形','绿化一组'],
 ['A-02','樟罗西城路草带',6728,'2026-12-18',14,'台湾草','修剪草坪','绿化一组'],
 ['A-03','东城路分车带',5174,'2026-12-22',12,'黄金榕','除杂草','绿化一组'],
 ['B-01','柏地社区口袋绿地',2847,'2026-12-25',7,'麦冬、桂花','浇灌','绿化二组'],
 ['B-02','百果洞社区路边绿地',5936,'2026-12-23',10,'福建茶','修剪整形','绿化二组'],
 ['B-03','柏峰路分车带',7461,'2026-12-07',21,'细叶榕、黄榕','修剪整形','绿化二组'],
 ['C-01','官仓路行道树带',8935,'2026-12-27',14,'秋枫、小叶榄仁','病虫害巡查','绿化三组'],
 ['C-06','石新路边坡绿地',6182,'2026-12-09',20,'蟛蜞菊、草皮','除杂草','绿化三组'],
]
const today=new Date('2026-12-30T00:00:00')
const plots=raw.map(([id,name,area,last,cycle,plant,task,owner])=>{
 const dt=new Date(last+'T00:00:00');dt.setDate(dt.getDate()+cycle)
 const diff=Math.round((dt-today)/86400000)
 const next=String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0')
 const state=id==='C-01'?'养护中':diff<0?'已逾期':diff<=3?'即将到期':'正常'
 return {id,name,area:n(area),areaN:area,last:last.slice(5),next,state,plot:id+' '+name,plant,task,cycle:'每 '+cycle+' 天',owner}
})
const plans=plots
const tasks=[['修剪',23,20],['浇灌',31,29],['施肥',9,7],['病虫害防治',8,7],['除杂草',17,14],['补植',6,4]]
const taskTotal=tasks.reduce((s,x)=>s+x[1],0),taskDone=tasks.reduce((s,x)=>s+x[2],0)
const soon=plots.filter(p=>p.state==='即将到期'),late=plots.filter(p=>p.state==='已逾期')
const kpis=[
 {l:'养护地块',v:plots.length,u:'块',d:'合计 '+n(plots.reduce((s,p)=>s+p.areaN,0))+' ㎡'},
 {l:'本月养护任务',v:taskTotal,u:'项',d:'完成 '+taskDone+' 项，完成率 '+(taskDone/taskTotal*100).toFixed(1)+'%'},
 {l:'3 天内到期',v:soon.length,u:'块',d:soon.map(p=>p.id).join('、')||'无',c:'#d98206'},
 {l:'逾期未养护',v:late.length,u:'块',d:late.map(p=>p.id).join('、'),c:'#e5484d'},
]
const pColor=(s)=>({'正常':'linear-gradient(135deg,#19b37f,#0b7d57)','即将到期':'linear-gradient(135deg,#e8a317,#c97c05)','已逾期':'linear-gradient(135deg,#f26d71,#cf3338)','养护中':'linear-gradient(135deg,#5b9bff,#2a66d9)'}[s])
const tagType=(s)=>({'正常':'success','即将到期':'warning','已逾期':'danger','养护中':'primary'}[s])
const bar=ref()
useChart(bar,()=>({
 tooltip:{trigger:'axis'},legend:{top:0},grid:{left:40,right:20,top:36,bottom:30},
 xAxis:{type:'category',data:tasks.map(t=>t[0]),axisLabel:{interval:0,fontSize:11,rotate:0,formatter:v=>v==='病虫害防治'?'病虫害':v}},
 yAxis:{type:'value',minInterval:1},
 series:[
 {name:'计划',type:'bar',data:tasks.map(t=>t[1]),itemStyle:{color:'#c9d6d1',borderRadius:[4,4,0,0]}},
 {name:'完成',type:'bar',data:tasks.map(t=>t[2]),itemStyle:{color:'#0f9d6e',borderRadius:[4,4,0,0]}}
 ]
}))
</script>
