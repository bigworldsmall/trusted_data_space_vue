<template>
  <div class="dashboard-container">
    <!-- Welcome Header -->
    <div class="welcome-header">
      <div class="welcome-text">
        <h1>您好, {{ userStore.userInfo?.userName || '管理员' }}! 👋</h1>
        <p>欢迎回到可信数据空间。今天有 3 条新的交易通知待处理。</p>
      </div>
    </div>

    <!-- Stats Row -->
    <el-row :gutter="24">
      <el-col :span="6" v-for="stat in stats" :key="stat.title">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" :style="{ color: stat.color, backgroundColor: stat.color + '15' }">
            <el-icon :size="24"><component :is="stat.icon" /></el-icon>
          </div>
          <div class="stat-info">
            <span class="stat-label">{{ stat.title }}</span>
            <div class="stat-value-group">
              <span class="stat-value">{{ stat.value }}</span>
              <span class="stat-trend" :class="stat.trend > 0 ? 'up' : 'down'">
                {{ stat.trend > 0 ? '+' : '' }}{{ stat.trend }}%
              </span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Main Content Row -->
    <el-row :gutter="24" class="content-row">
      <el-col :span="16">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="title">交易趋势分析</span>
              <el-radio-group v-model="chartTime" size="small">
                <el-radio-button label="7d">近7天</el-radio-button>
                <el-radio-button label="30d">近30天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div class="chart-container">
            <v-chart class="chart" :option="chartOption" autoresize />
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never" class="recent-card">
          <template #header>
            <div class="card-header">
              <span class="title">最近动态</span>
              <el-link type="primary" :underline="false">查看全部</el-link>
            </div>
          </template>
          <div class="activity-list">
            <div v-for="(item, index) in activities" :key="index" class="activity-item">
              <div class="activity-dot" :style="{ backgroundColor: item.color }"></div>
              <div class="activity-content">
                <p class="activity-msg">{{ item.msg }}</p>
                <span class="activity-time">{{ item.time }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Recent Orders Table -->
    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">最新成交订单</span>
        </div>
      </template>
      <el-table :data="recentOrders" style="width: 100%" :header-cell-style="{ background: '#f8fafc' }">
        <el-table-column prop="orderId" label="订单编号" width="120" />
        <el-table-column prop="assetName" label="资产名称">
          <template #default="scope">
            <div class="asset-cell">
              <el-icon><Files /></el-icon>
              <span>{{ scope.row.assetName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="成交金额">
          <template #default="scope">
            <span class="price-text">{{ scope.row.assetPrice }} {{ scope.row.priceUnit }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="交易时间" width="200" />
        <el-table-column label="状态" width="120">
          <template #default>
            <el-tag type="success" effect="light" round>已完成</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useUserStore } from '../../store/user';
import { 
  Files
} from '@element-plus/icons-vue';
import { getAssetList } from '../../api/asset';
import { getMyOrders, getAllOrders } from '../../api/order';
import { getMyProjects } from '../../api/project';
import { getActiveUserCount } from '../../api/user';

// ECharts setup
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components';
import VChart from 'vue-echarts';

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent, LegendComponent]);

const userStore = useUserStore();
const chartTime = ref('7d');

const stats = ref([
  { title: '全网资产', value: '1,284', icon: 'Files', color: '#4f46e5', trend: 12.5 },
  { title: '我的订单', value: '0', icon: 'ShoppingCart', color: '#10b981', trend: 8.2 },
  { title: '正在运行项目', value: '0', icon: 'Collection', color: '#f59e0b', trend: -2.4 },
  { title: '系统活跃用户', value: '42', icon: 'User', color: '#ef4444', trend: 5.7 },
]);

const recentOrders = ref([]);
const activities = ref([
  { msg: '成功购买了 "医疗影像数据集-V2"', time: '2小时前', color: '#10b981' },
  { msg: '创建了新项目 "跨域隐私计算研究"', time: '5小时前', color: '#4f46e5' },
  { msg: '上传了数据资产 "交通流历史记录"', time: '1天前', color: '#f59e0b' },
]);

const chartOption = ref({
  tooltip: { trigger: 'axis' },
  grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    axisLine: { lineStyle: { color: '#e2e8f0' } }
  },
  yAxis: { type: 'value', axisLine: { show: false } },
  series: [
    {
      name: '交易额',
      type: 'line',
      smooth: true,
      data: [120, 132, 101, 134, 90, 230, 210],
      itemStyle: { color: '#4f46e5' },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: '#4f46e533' }, { offset: 1, color: '#4f46e500' }]
        }
      }
    }
  ]
});

const fetchData = async () => {
  try {
    const assetList = await getAssetList() as any;
    stats.value[0].value = assetList.length.toLocaleString();

    const myOrders = await getMyOrders() as any;
    stats.value[1].value = myOrders.length.toString();
    
    const allOrders = await getAllOrders() as any;
    recentOrders.value = allOrders; 

    const projects = await getMyProjects() as any;
    stats.value[2].value = projects.length.toString();

    const activeUsers = await getActiveUserCount() as any;
    stats.value[3].value = activeUsers.toString();
  } catch (error) {
    console.error(error);
  }
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.dashboard-container {
  max-width: 1400px;
  margin: 0 auto;
}

.welcome-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.welcome-text h1 {
  font-size: 28px;
  color: #0f172a;
  margin: 0 0 8px;
}

.welcome-text p {
  color: #64748b;
  margin: 0;
}

.stat-card {
  padding: 8px;
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 4px;
  display: block;
}

.stat-value-group {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
}

.stat-trend {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 4px;
}

.stat-trend.up { color: #10b981; background: #10b98115; }
.stat-trend.down { color: #ef4444; background: #ef444415; }

.content-row {
  margin-top: 32px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header .title {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
}

.chart-container {
  height: 350px;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.activity-item {
  display: flex;
  gap: 16px;
}

.activity-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 6px;
  flex-shrink: 0;
}

.activity-msg {
  margin: 0 0 4px;
  font-size: 14px;
  color: #334155;
}

.activity-time {
  font-size: 12px;
  color: #94a3b8;
}

.table-card {
  margin-top: 32px;
}

.asset-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #4f46e5;
  font-weight: 500;
}

.price-text {
  font-weight: 600;
  color: #1e293b;
}
</style>
