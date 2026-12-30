import { createRouter, createWebHashHistory } from 'vue-router'

export const menus = [
  { path: '/overview', title: '工作台总览', icon: 'DataBoard' },
  { path: '/vehicles', title: '车辆监控', icon: 'Van' },
  { path: '/orders', title: '工单中心', icon: 'Tickets' },
  { path: '/schedule', title: '排班考勤', icon: 'Calendar' },
  { path: '/green', title: '绿化养护', icon: 'Sunny' },
  { path: '/dispatch', title: '劳务派遣对账', icon: 'UserFilled' },
  { path: '/property', title: '物业报修', icon: 'OfficeBuilding' },
  { path: '/robots', title: '机器人设备', icon: 'Cpu' },
  { path: '/business', title: '项目经营', icon: 'TrendCharts' },
]

const routes = [
  { path: '/', redirect: '/overview' },
  ...menus.map((m) => ({
    path: m.path,
    meta: { title: m.title },
    component: () => import(`./views/${m.path.slice(1)}.vue`),
  })),
]

export default createRouter({ history: createWebHashHistory(), routes })
