<template>
  <div>
    <div class="page-head">
      <div><h2>车辆监控</h2><p>东莞樟木头 · 洗扫车、洒水车、压缩式垃圾车位置与轨迹回放</p></div>
      <div class="legend"><span><i style="background:#0f9d6e"></i>作业中</span><span><i style="background:#2f7cf6"></i>行驶中</span><span><i style="background:#f59e0b"></i>停留</span><span><i style="background:#9aa5a1"></i>离线</span><span><i style="background:#e5484d"></i>维修</span></div>
    </div>
    <div class="grid kpis">
      <div class="card kpi" v-for="k in kpis" :key="k.l"><div class="label">{{ k.l }}</div><div class="value">{{ k.v }}<small>{{ k.u }}</small></div><div class="delta">{{ k.d }}</div></div>
    </div>
    <div class="grid" style="grid-template-columns: 1fr 320px">
      <div class="card" style="padding: 10px">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 8px 10px">
          <b>{{ mode === 'live' ? '实时位置' : '莞樟路轨迹回放 · ' + vehicles[0].plate + ' · ' + roadLength + ' km' }}</b>
          <div style="display:flex;gap:8px;align-items:center">
            <el-radio-group v-model="mode" size="small" @change="switchMode"><el-radio-button value="live">实时位置</el-radio-button><el-radio-button value="track">轨迹回放</el-radio-button></el-radio-group>
            <template v-if="mode === 'track'">
              <el-button size="small" type="primary" @click="togglePlay">{{ playing ? '暂停' : '播放' }}</el-button>
              <el-slider v-model="progress" :max="track.length - 1" style="width: 160px" @input="drawTrack" />
              <span class="muted" style="font-size:12px">{{ trackTime }}</span>
            </template>
          </div>
        </div>
        <div ref="mapEl" style="height: 540px; border-radius: 8px; overflow: hidden"></div>
      </div>
      <div class="card">
        <h3>车辆列表 <span class="sub">{{ vehicles.length }} 辆</span></h3>
        <div class="veh-list">
          <div v-for="v in vehicles" :key="v.plate" class="veh-item" :class="{ on: current.plate === v.plate }" @click="select(v)">
            <div class="t"><span>{{ v.plate }}</span><el-tag size="small" :type="tagType(v.status)">{{ v.status }}</el-tag></div>
            <div class="m"><span>{{ v.model }}</span></div>
            <div class="m"><span>{{ v.driver }}</span><span>{{ v.speed }} km/h</span><span>今日 {{ v.km }} km</span></div>
            <div class="m"><span>责任路段：{{ v.road }}</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import L from 'leaflet'
import { vehicles, vehicleOnline, sum } from '../data'
import { roadTrack, roadLength } from '../track'

const colors = { 作业中: '#0f9d6e', 行驶中: '#2f7cf6', 停留: '#f59e0b', 离线: '#9aa5a1', 维修: '#e5484d' }
const kpis = [
 { l: '车辆总数', v: vehicles.length, u: '辆', d: ['洗扫车','洒水车','压缩车'].map(t=>t.replace('车','')+' '+vehicles.filter(v=>v.type===t).length).join(' · ')+' · 其他 2' },
 { l: '在线车辆', v: vehicleOnline, u: '辆', d: '离线 '+vehicles.filter(v=>v.status==='离线').length+' · 维修 '+vehicles.filter(v=>v.status==='维修').length },
 { l: '今日作业里程', v: sum(vehicles,'km').toFixed(1), u: 'km', d: '全部在管车辆合计' },
 { l: '今日报警', v: 3, u: '次', d: '超速 1 · 偏离路线 1 · 长时间停留 1' },
]
const tagType = (s) => ({ 作业中: 'success', 行驶中: 'primary', 停留: 'warning', 离线: 'info', 维修: 'danger' }[s])

const mapEl = ref()
const mode = ref('live')
const current = ref(vehicles[0])
const progress = ref(0)
const playing = ref(false)
let map, liveLayer, trackLayer, timer

// 道路底线取自 OpenStreetMap；行驶过程为模拟
const track = roadTrack
const trackTime = computed(() => {
  const m = 6 * 60 + 17 + progress.value
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
})

function icon(v) {
  return L.divIcon({ className: '', html: `<div class="veh-dot" style="background:${colors[v.status]}">${v.type.slice(0, 1)}</div>`, iconSize: [26, 26], iconAnchor: [13, 13] })
}
function drawLive() {
  liveLayer.clearLayers()
  vehicles.forEach((v) => {
    L.marker([v.lat, v.lng], { icon: icon(v) }).bindPopup(`<b>${v.plate}</b><br>${v.model} · ${v.driver}<br>状态：${v.status} · ${v.speed} km/h<br>路段：${v.road}`).addTo(liveLayer)
  })
}
function drawTrack() {
  if (!trackLayer) return
  trackLayer.clearLayers()
  L.polyline(track, { color: '#b9c7c2', weight: 5, dashArray: '6 6' }).addTo(trackLayer)
  const done = track.slice(0, progress.value + 1)
  L.polyline(done, { color: '#0f9d6e', weight: 5 }).addTo(trackLayer)
  L.circleMarker(track[0], { radius: 7, color: '#fff', weight: 2, fillColor: '#2f7cf6', fillOpacity: 1 }).bindTooltip('起点 06:17').addTo(trackLayer)
  L.circleMarker(track[track.length - 1], { radius: 7, color: '#fff', weight: 2, fillColor: '#e5484d', fillOpacity: 1 }).bindTooltip('终点').addTo(trackLayer)
  L.marker(done[done.length - 1], { icon: icon({ ...current.value, status: '作业中' }) }).addTo(trackLayer)
}
function switchMode() {
  stop()
  if (mode.value === 'live') { map.removeLayer(trackLayer); liveLayer.addTo(map); drawLive() }
  else { map.removeLayer(liveLayer); trackLayer.addTo(map); progress.value = 0; drawTrack(); map.fitBounds(L.latLngBounds(track).pad(0.2)) }
}
function select(v) {
  current.value = v
  if (mode.value === 'live') map.flyTo([v.lat, v.lng], 15)
  else { progress.value = 0; drawTrack() }
}
function stop() { playing.value = false; clearInterval(timer) }
function togglePlay() {
  if (playing.value) return stop()
  if (progress.value >= track.length - 1) progress.value = 0
  playing.value = true
  timer = setInterval(() => {
    progress.value++
    drawTrack()
    if (progress.value >= track.length - 1) stop()
  }, 300)
}
onMounted(() => {
  map = L.map(mapEl.value).setView([22.91, 114.078], 14)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(map)
  liveLayer = L.layerGroup().addTo(map)
  trackLayer = L.layerGroup()
  drawLive()
})
onBeforeUnmount(() => { stop(); map && map.remove() })
</script>
