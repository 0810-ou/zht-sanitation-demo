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
        <h3>回访满意度 <span class="sub">12 月</span></h3>
        <div style="text-align:center;padding:6px 0 10px"><el-rate :model-value="avg" disabled show-score score-template="{value} 分" /></div>
        <div v-for="s in sats" :key="s.l" style="display:flex;align-items:center;gap:10px;margin:8px 0">
          <span style="width:60px;font-size:12px" class="muted">{{ s.l }}</span><el-progress :percentage="s.v" :color="s.c" style="flex:1" />
        </div>
      </div>
    </div>
    <div class="card">
      <h3>报修工单</h3>
      <el-table :data="paged" :row-class-name="({ row }) => (row.overdue ? 'row-overdue' : '')">
        <el-table-column prop="id" label="报修单号" width="150" />
        <el-table-column prop="place" label="位置" min-width="160" />
        <el-table-column prop="type" label="类型" width="100" />
        <el-table-column prop="desc" label="问题描述" min-width="180" />
        <el-table-column prop="worker" label="维修人员" width="90" />
        <el-table-column prop="time" label="报修时间" width="110" />
        <el-table-column label="状态" width="90"><template #default="{ row }"><el-tag size="small" :type="st(row.status)">{{ row.status }}</el-tag></template></el-table-column>
        <el-table-column label="回访" width="150"><template #default="{ row }"><el-rate v-if="row.score" :model-value="row.score" disabled size="small" /><span v-else class="muted">{{ row.status === '已完成' ? '待回访' : '—' }}</span></template></el-table-column>
      </el-table>
<el-pagination v-model:current-page="page" :page-size="10" :total="list.length" layout="total, prev, pager, next" style="margin-top:14px;justify-content:flex-end" small />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useChart, palette } from '../useChart'
const raw = [
 ['6 栋 2 单元','排水','雨天过后一楼楼梯间地漏返水，地面有积水','维修 W02','12-30 15:36','维修中',0],
 ['地下车库','照明','B1 层东侧靠消防通道两盏灯不亮','维修 W03','12-30 11:08','已完成',5],
 ['2 栋南门','门禁','南门闭门器松动，单元门关不严','维修 W01','12-30 08:47','已完成',4],
 ['7 栋楼顶','水电维修','楼顶水箱补水阀渗水，屋顶通道有水渍','维修 W02','12-29 18:23','已完成',0],
 ['4 栋 1 单元','门禁','对讲主机呼叫没有声音，住户反映两次','—','12-29 10:34','待派工',0],
 ['1 栋 2 号电梯','电梯','电梯到 5 层时门反复合上又打开','外协维保','12-28 16:48','已完成',5],
 ['物业服务中心','空调','服务中心空调室内机滴水','维修 W01','12-28 09:17','已完成',3],
 ['8 栋旁','排水','非机动车棚排水沟被落叶堵住','维修 W03','12-27 17:42','已完成',4],
 ['3 栋 1 单元','照明','3 层至 4 层声控灯闪烁','维修 W01','12-27 07:56','已完成',5],
 ['中庭','水电维修','中庭景观水龙头关不紧，持续流水','维修 W02','12-26 14:29','已完成',4],
 ['5 栋电梯','电梯','电梯轿厢照明灯偏暗','外协维保','12-25 13:11','待配件',0],
 ['9 栋 1 单元','其他','单元公示栏玻璃边框脱落','维修 W03','12-24 10:26','已完成',4],
]
const list=raw.map((r,i)=>({
 id:'WY-2026'+r[4].slice(0,2)+r[4].slice(3,5)+'-'+String(12-i).padStart(3,'0'),
 place:'小区 B · '+r[0],type:r[1],desc:r[2],worker:r[3],time:r[4],status:r[5],score:r[6],
 overdue:['待派工','待配件'].includes(r[5])
}))
const extra=[
 ['水电维修','公共洗手池下方水管接头漏水'],['照明','车库入口指示灯不亮'],
 ['排水','楼栋后门雨水箅子堵塞'],['水电维修','楼栋外墙公共水表漏水'],
 ['门禁','单元门门禁卡偶尔识别失败'],['照明','地下车库 B1 西侧灯管损坏'],
 ['空调','地下室值班室空调不制冷'],['其他','楼栋公共区域扶手螺丝松动'],
 ['水电维修','公共厕所冲水阀失灵'],['照明','中庭步道灯不亮'],['排水','车库坡道截水沟积水']
]
extra.forEach(([type,desc],i)=>{
 const day=String(21-i*2).padStart(2,'0')
 list.push({id:'WY-202612'+day+'-001',place:'小区 B · '+(i+1)+' 栋公共区域',type,desc,
 worker:'维修 W0'+(i%3+1),time:'12-'+day+' '+String(8+(i*3)%10).padStart(2,'0')+':'+String(7+(i*11)%49).padStart(2,'0'),
 status:'已完成',score:i===3?0:[5,4,5,3,5,4,2,5,4,5,4][i]})
})
const done=list.filter(x=>x.status==='已完成')
const visited=done.filter(x=>x.score>0)
const sats=[
 [5,'非常满意','#0f9d6e'],[4,'满意','#2f7cf6'],[3,'一般','#f59e0b']
].map(([s,l,c])=>({l,c,v:Number((visited.filter(x=>x.score===s).length/visited.length*100).toFixed(1))}))
sats.push({l:'不满意',c:'#e5484d',v:Number((visited.filter(x=>x.score<=2).length/visited.length*100).toFixed(1))})
const avg=Number((visited.reduce((s,x)=>s+x.score,0)/visited.length).toFixed(1))
const kpis=[
 {l:'12 月报修',v:list.length,u:'单',d:'某物业小区物业项目 B'},
 {l:'已完成',v:done.length,u:'单',d:'完成率 '+(done.length/list.length*100).toFixed(1)+'%'},
 {l:'超时未处理',v:list.filter(x=>x.overdue).length,u:'单',d:'已提醒工程主管 M02',c:'#e5484d'},
 {l:'回访率',v:(visited.length/done.length*100).toFixed(1),u:'%',d:'已回访 '+visited.length+' / '+done.length+' 单'},
 {l:'待回访',v:done.length-visited.length,u:'单',d:'维修完成 24 小时内回访'},
]
const st=(s)=>({'待派工':'danger','待配件':'danger','维修中':'warning','已完成':'success'}[s])
const page=ref(1)
const paged=computed(()=>list.slice((page.value-1)*10,page.value*10))
const types=['水电维修','照明','门禁','空调','排水','电梯','其他']
const pie=ref()
useChart(pie,()=>({
 color:palette,tooltip:{trigger:'item'},legend:{orient:'vertical',right:10,top:'middle'},
 series:[{type:'pie',radius:['40%','68%'],center:['38%','50%'],label:{formatter:'{c} 单'},
 data:types.map(name=>({name,value:list.filter(x=>x.type===name).length}))}]
}))
</script>
