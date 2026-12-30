<template>
  <div>
    <div class="page-head">
      <div><h2>项目经营</h2><p>12 月项目收入、成本、毛利与回款 · 除樟实集团中标金额外，均为测算示例</p></div>
      <el-button type="primary">导出经营月报</el-button>
    </div>
    <div class="card mb" style="background: linear-gradient(120deg,#0b6b4d,#0f9d6e 60%,#2fd39a); color:#fff; display:flex; justify-content:space-between; align-items:center">
      <div>
        <div style="font-size:13px;opacity:.85">重点项目 · 2026-03-09 中标</div>
        <div style="font-size:22px;font-weight:700;margin:4px 0">樟实集团保洁项目</div>
        <div style="opacity:.9">公开中标金额 <b style="font-size:20px">¥ {{ n(contractAmount) }}</b> · 服务期未公开，暂按 12 个月均摊测算</div>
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
      <h3>各项目经营明细 <span class="sub">2026 年 12 月 · 万元</span></h3>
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
        <el-table-column label="回款状态" width="100"><template #default="{ row }"><el-tag size="small" :type="row.rs === '已回款' ? 'success' : row.rs === '逾期' ? 'danger' : row.rs === '待结算' ? 'info' : 'warning'">{{ row.rs }}</el-tag></template></el-table-column>
      </el-table>
    </div>
    <div class="card mb" style="margin-top:16px">
      <h3>樟实集团保洁项目结算与回款台账 <span class="sub">金额：元</span></h3>
      <el-table :data="ledger" size="small">
        <el-table-column prop="m" label="月份" width="85" />
        <el-table-column label="考核扣款" align="right"><template #default="{row}">{{ n(row.deduct) }}</template></el-table-column>
        <el-table-column label="确认收入" align="right"><template #default="{row}">{{ n(row.income) }}</template></el-table-column>
        <el-table-column prop="submitted" label="提交结算" width="125" />
        <el-table-column label="已回款" align="right"><template #default="{row}">{{ n(row.got) }}</template></el-table-column>
        <el-table-column prop="received" label="最近到账" width="125" />
        <el-table-column label="未回款" align="right"><template #default="{row}">{{ n(row.remaining) }}</template></el-table-column>
        <el-table-column label="状态" width="105"><template #default="{row}"><el-tag size="small" :type="row.status==='已回款'?'success':row.status==='部分回款'?'warning':'info'">{{row.status}}</el-tag></template></el-table-column>
      </el-table>
    </div>
    <div class="card">
      <h3>供应商资格 <span class="sub">公开信息</span></h3>
      <el-table :data="[{name:'东进生态绿化保洁供应商库',date:'2026-10-19',status:'已入围',note:'仅记录入库资格；后续派单另行统计'}]" size="small">
        <el-table-column prop="name" label="名称" min-width="220" />
        <el-table-column prop="date" label="公示日期" width="140" />
        <el-table-column prop="status" label="状态" width="120" />
        <el-table-column prop="note" label="说明" min-width="260" />
      </el-table>
    </div>
  </div>
</template>


<script setup>
import { ref } from 'vue'
import { useChart, palette } from '../useChart'
import { projects, P, totals as T, zsMonths, contractAmount, sum, n, wan, pct, yuan } from '../data'
const zsIncome=sum(zsMonths,'income'), zsGot=sum(zsMonths,'got')
const head = [
 {l:'6–12 月累计确认收入',v:'¥ '+wan(zsIncome)+' 万'},
 {l:'累计毛利',v:'¥ '+wan(sum(zsMonths,'profit'))+' 万'},
 {l:'累计回款率',v:pct(zsGot,zsIncome)+'%'},
]
const kpis=[
 {l:'12 月预计收入（全部项目）',v:wan(T.income),u:'万元',d:T.projects+' 个项目合计'},
 {l:'12 月预计成本',v:wan(T.labor+T.other),u:'万元',d:'人工占比 '+pct(T.labor,T.labor+T.other)+'%'},
 {l:'12 月预计毛利',v:wan(T.profit),u:'万元',d:'综合毛利率 '+pct(T.profit,T.income)+'%'},
 {l:'12 月回款率',v:pct(T.got,T.income),u:'%',d:'已登记回款 / 预收款 '+wan(T.got)+' 万元'},
 {l:'逾期应收',v:wan(T.overdue),u:'万元',d:'涉及 '+projects.filter(p=>p.rs==='逾期').length+' 个项目',c:'#e5484d'},
]
const moneyKeys=['income','labor','other','profit','due','got']
const rows=projects.map(p=>({
 name:p.name,biz:p.biz,income:wan(p.income),labor:wan(p.labor),other:wan(p.other),
 profit:wan(p.profit),margin:pct(p.profit,p.income)+'%',due:wan(p.income),got:wan(p.got),rs:p.rs
}))
const summary=({columns})=>columns.map((c,i)=>{
 if(i===0)return '合计'
 if(c.property==='margin')return pct(T.profit,T.income)+'%'
 if(moneyKeys.includes(c.property)){
  const k=c.property==='due'?'income':c.property
  return wan(T[k])
 }
 return ''
})
const payDates=[
 ['07-14 15:26','07-15 10:38'],['08-12 11:17','08-14 16:09'],['09-11 09:43','09-15 14:27'],
 ['10-13 16:21','10-16 11:52'],['11-12 10:35','11-13 15:18'],['12-11 14:08','12-18 10:46'],
 ['待提交','—']
]
const ledger=zsMonths.map((x,i)=>({
 ...x,
 status:x.got>=x.income?'已回款':x.got>0?'部分回款':'待结算',
 submitted:payDates[i][0], received:payDates[i][1],
 remaining:x.income-x.got,
}))
const trend=ref(),pie=ref()
useChart(trend,()=>({
 tooltip:{trigger:'axis',valueFormatter:v=>Number(v).toFixed(2)+' 万元'},
 legend:{top:0},grid:{left:45,right:20,top:36,bottom:30},
 xAxis:{type:'category',data:zsMonths.map(x=>x.m)},yAxis:{type:'value'},
 series:[
 {name:'收入',type:'bar',data:zsMonths.map(x=>Number(wan(x.income))),itemStyle:{color:'#0f9d6e',borderRadius:[4,4,0,0]}},
 {name:'成本',type:'bar',data:zsMonths.map(x=>Number(wan(x.cost))),itemStyle:{color:'#c9d6d1',borderRadius:[4,4,0,0]}},
 {name:'毛利',type:'line',smooth:true,data:zsMonths.map(x=>Number(wan(x.profit))),itemStyle:{color:'#f59e0b'}},
 ]
}))
const zs=P.zs
const detail=[
 {name:'人工成本',value:zs.labor},
 {name:'清洁物料',value:14683},
 {name:'设备折旧',value:8756},
 {name:'项目管理及其他',value:zs.other-14683-8756},
]
useChart(pie,()=>({
 color:palette,tooltip:{trigger:'item',formatter:(x)=>x.name+'：'+wan(x.value)+' 万元（'+x.percent+'%）'},legend:{bottom:0},
 series:[{type:'pie',radius:['42%','66%'],center:['50%','44%'],label:{formatter:'{d}%'},data:detail}]
}))
</script>
