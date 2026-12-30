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
      <h3>客户结算对账 <span class="sub">2026 年 12 月预计</span></h3>
      <el-table :data="clients" show-summary :summary-method="summary">
        <el-table-column prop="client" label="用工客户" min-width="150" />
        <el-table-column prop="heads" label="派遣人数" width="90" align="center" />
        <el-table-column prop="hours" label="客户确认工时" width="110" align="right" />
        <el-table-column prop="price" label="结算单价" width="100" align="right" />
        <el-table-column prop="settle" label="应结算金额" width="120" align="right" />
        <el-table-column prop="wage" label="员工用工成本" width="120" align="right" />
        <el-table-column prop="profit" label="结算减用工成本" width="130" align="right" />
        <el-table-column label="差异" width="110" align="right"><template #default="{ row }"><span :style="{ color: row.diff ? '#e5484d' : '#0f9d6e' }">{{ row.diff ? row.diff : '一致' }}</span></template></el-table-column>
        <el-table-column label="对账状态" width="100"><template #default="{ row }"><el-tag size="small" :type="row.st === '已确认' ? 'success' : row.st === '有差异' ? 'danger' : 'warning'">{{ row.st }}</el-tag></template></el-table-column>
      </el-table>
    </div>
    <div class="grid" style="grid-template-columns: 3fr 2fr">
      <div class="card">
        <h3>派遣员工考勤与工资明细 <span class="sub">客户：某电子制造客户 A</span></h3>
        <el-table :data="emps" size="small">
          <el-table-column prop="no" label="员工编号" width="90" />
          <el-table-column prop="name" label="姓名" width="70" />
          <el-table-column prop="days" label="出勤天数" width="80" align="center" />
          <el-table-column prop="hours" label="正常工时" width="80" align="right" />
          <el-table-column prop="ot" label="加班工时" width="80" align="right" />
          <el-table-column prop="clientH" label="客户确认" width="80" align="right" />
          <el-table-column prop="wage" label="应发工资" width="90" align="right" />
          <el-table-column label="核对" min-width="100"><template #default="{ row }"><el-tag size="small" :type="row.hours + row.ot === row.clientH ? 'success' : 'danger'">{{ row.hours + row.ot === row.clientH ? '一致' : '差 ' + (row.hours + row.ot - row.clientH) + ' 小时' }}</el-tag></template></el-table-column>
        </el-table>
      </div>
      <div class="card"><h3>近 6 个月派遣结算与工资 <span class="sub">万元</span></h3><div ref="trend" class="chart"></div></div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useChart } from '../useChart'
import { dispatchClients, dispatchTotals as D, P, sum, n, yuan, wan, pct } from '../data'
const month = ref(new Date(2026, 11, 1))
const confirmed = sum(dispatchClients.filter(c=>c.st==='已确认'),'settleN')
const kpis = [
  { l: '派遣员工', v: D.heads, u: '人', d: '分布在 '+D.heads && '分布在 '+dispatchClients.length+' 家用工客户 · 今日到岗 '+P.pq.actual+' 人' },
  { l: '12 月客户结算', v: wan(D.settle), u: '万元', d: '已确认 '+wan(confirmed)+' 万元' },
  { l: '12 月用工成本', v: wan(D.wage), u: '万元', d: '工资、社保及加班费' },
  { l: '派遣毛利', v: wan(P.pq.profit), u: '万元', d: '毛利率 '+pct(P.pq.profit,P.pq.income)+'%，含其他费用 '+yuan(P.pq.other) },
  { l: '对账差异', v: D.diffCount, u: '笔', d: '客户少确认 '+yuan(-D.diff), c: '#e5484d' },
]
const clients = dispatchClients.map(c=>({
 client:c.client, heads:c.heads, hours:n(c.hours), price:c.price.toFixed(1)+' 元/时',
 settle:yuan(c.settleN), wage:yuan(c.wageN), profit:yuan(c.profitN),
 diff:c.diffN?'-'+yuan(-c.diffN):'', st:c.st
}))
const summary = ({ columns }) => columns.map((c, i) => (i === 0 ? '合计' : { 1: D.heads, 2:n(D.hours), 4: yuan(D.settle), 5: yuan(D.wage), 6: yuan(D.profit), 7: '-'+yuan(-D.diff) }[i] || ''))
const emps = [
 ['PQ-0101','员工甲',25,196,27.5,0],
 ['PQ-0102','员工乙',24,188.5,23,0],
 ['PQ-0103','员工丙',25,198,31.5,0],
 ['PQ-0104','员工丁',23,179,18.5,0],
 ['PQ-0105','员工戊',25,194.5,29,0],
 ['PQ-0106','员工己',21,166,11.5,0],
].map(([no,name,days,hours,ot,diff])=>({
 no,name,days,hours,ot,clientH:hours+ot-diff,
 wage:yuan(hours*19.6+ot*19.6*1.5+186+(days%3)*23)
}))
const histS=[68.73,71.26,69.84,72.91,71.48,Number(wan(D.settle))]
const histW=[58.42,60.17,59.36,61.85,60.94,Number(wan(D.wage))]
const trend=ref()
useChart(trend, () => ({
 tooltip:{trigger:'axis'},legend:{top:0},grid:{left:40,right:20,top:36,bottom:30},
 xAxis:{type:'category',data:['7月','8月','9月','10月','11月','12月']},yAxis:{type:'value'},
 series:[
 {name:'客户结算',type:'bar',data:histS,itemStyle:{color:'#0f9d6e',borderRadius:[4,4,0,0]}},
 {name:'用工成本',type:'bar',data:histW,itemStyle:{color:'#2f7cf6',borderRadius:[4,4,0,0]}},
 {name:'结算减用工成本',type:'line',smooth:true,data:histS.map((v,i)=>Number((v-histW[i]).toFixed(2))),itemStyle:{color:'#f59e0b'}},
 ]
}))
</script>
