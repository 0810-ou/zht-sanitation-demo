import { onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'

export const palette = ['#0f9d6e', '#2f7cf6', '#f59e0b', '#8b5cf6', '#e5484d', '#14b8a6', '#64748b']

export function useChart(elRef, optionFn) {
  let chart
  const resize = () => chart && chart.resize()
  onMounted(() => {
    chart = echarts.init(elRef.value)
    chart.setOption(optionFn())
    window.addEventListener('resize', resize)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('resize', resize)
    chart && chart.dispose()
  })
  return { set: (o) => chart && chart.setOption(o, true) }
}
