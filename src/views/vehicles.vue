<template>
  <div>
    <div class="page-head">
      <div><h2>车辆监控</h2><p>东莞樟木头 · 清扫车、洒水车、垃圾收运车实时位置与轨迹回放</p></div>
      <div class="legend"><span><i style="background:#0f9d6e"></i>作业中</span><span><i style="background:#2f7cf6"></i>行驶中</span><span><i style="background:#f59e0b"></i>停留</span><span><i style="background:#9aa5a1"></i>离线</span></div>
    </div>
    <div class="grid kpis">
      <div class="card kpi" v-for="k in kpis" :key="k.l"><div class="label">{{ k.l }}</div><div class="value">{{ k.v }}<small>{{ k.u }}</small></div><div class="delta">{{ k.d }}</div></div>
    </div>
    <div class="grid" style="grid-template-columns: 1fr 320px">
      <div class="card" style="padding: 10px">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 8px 10px">
          <b>{{ mode === 'live' ? '实时位置' : '轨迹回放 · ' + current.plate }}</b>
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
            <div class="m"><span>{{ v.type }}</span><span>{{ v.driver }}</span><span>{{ v.speed }} km/h</span></div>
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

const vehicles = [
  { plate: '粤S·H1201', type: '洗扫车', driver: '司机 A01', status: '作业中', speed: 12, road: '樟木头大道', lat: 22.9135, lng: 114.0712 },
  { plate: '粤S·H1202', type: '洒水车', driver: '司机 A02', status: '作业中', speed: 18, road: '莞樟路', lat: 22.9068, lng: 114.0835 },
  { plate: '粤S·H1203', type: '压缩式垃圾车', driver: '司机 A03', status: '行驶中', speed: 36, road: '樟洋路收运线', lat: 22.9201, lng: 114.0902 },
  { plate: '粤S·H1204', type: '护栏清洗车', driver: '司机 A04', status: '停留', speed: 0, road: '东城路', lat: 22.9012, lng: 114.0668 },
  { plate: '粤S·H1205', type: '洗扫车', driver: '司机 A05', status: '作业中', speed: 10, road: '石新路', lat: 22.9178, lng: 114.0621 },
  { plate: '粤S·H1206', type: '雾炮车', driver: '司机 A06', status: '行驶中', speed: 25, road: '圩镇片区', lat: 22.9089, lng: 114.0761 },
  { plate: '粤S·H1207', type: '压缩式垃圾车', driver: '司机 A07', status: '离线', speed: 0, road: '官仓片区', lat: 22.9265, lng: 114.0788 },
  { plate: '粤S·H1208', type: '路面养护车', driver: '司机 A08', status: '作业中', speed: 8, road: '柏地片区', lat: 22.8995, lng: 114.0915 },
]
const kpis = [
  { l: '车辆总数', v: 31, u: '辆', d: '洗扫 9 · 洒水 6 · 收运 10 · 其他 6' },
  { l: '在线车辆', v: 27, u: '辆', d: '在线率 87.1%' },
  { l: '今日作业里程', v: '1,286', u: 'km', d: '计划完成率 92%' },
  { l: '今日报警', v: 3, u: '次', d: '超速 1 · 偏离路线 1 · 长时间停留 1' },
]
const colors = { 作业中: '#0f9d6e', 行驶中: '#2f7cf6', 停留: '#f59e0b', 离线: '#9aa5a1' }
const tagType = (s) => ({ 作业中: 'success', 行驶中: 'primary', 停留: 'warning', 离线: 'info' }[s])

const mapEl = ref()
const mode = ref('live')
const current = ref(vehicles[0])
const progress = ref(0)
const playing = ref(false)
let map, liveLayer, trackLayer, timer

// 模拟轨迹：沿樟木头几条道路折返
const track = Array.from({ length: 60 }, (_, i) => {
  const t = i / 59
  const lat = 22.904 + t * 0.016 + Math.sin(t * 9) * 0.0012
  const lng = 114.064 + t * 0.024 + Math.cos(t * 6) * 0.0015
  return [lat, lng]
})
const trackTime = computed(() => {
  const m = 6 * 60 + progress.value * 4
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
})

function icon(v) {
  return L.divIcon({ className: '', html: `<div class="veh-dot" style="background:${colors[v.status]}">${v.type.slice(0, 1)}</div>`, iconSize: [26, 26], iconAnchor: [13, 13] })
}
function drawLive() {
  liveLayer.clearLayers()
  vehicles.forEach((v) => {
    L.marker([v.lat, v.lng], { icon: icon(v) }).bindPopup(`<b>${v.plate}</b><br>${v.type} · ${v.driver}<br>状态：${v.status} · ${v.speed} km/h<br>路段：${v.road}`).addTo(liveLayer)
  })
}
function drawTrack() {
  if (!trackLayer) return
  trackLayer.clearLayers()
  L.polyline(track, { color: '#b9c7c2', weight: 5, dashArray: '6 6' }).addTo(trackLayer)
  const done = track.slice(0, progress.value + 1)
  L.polyline(done, { color: '#0f9d6e', weight: 5 }).addTo(trackLayer)
  L.circleMarker(track[0], { radius: 7, color: '#fff', weight: 2, fillColor: '#2f7cf6', fillOpacity: 1 }).bindTooltip('起点 06:00').addTo(trackLayer)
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
  // 作业区域示意
  L.polygon([[22.903, 114.062], [22.922, 114.066], [22.924, 114.092], [22.905, 114.095]], { color: '#0f9d6e', weight: 1, fillOpacity: 0.06 }).bindTooltip('樟木头镇环卫作业片区').addTo(map)
  drawLive()
})
onBeforeUnmount(() => { stop(); map && map.remove() })
</script>
