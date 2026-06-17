<template>
  <div class="orders-container">
    <div class="page-header">
      <div class="header-content">
        <h1>交易订单记录</h1>
        <p>查看并管理您的数据资产交易历史，确保每一笔交易都可追溯。 </p>
      </div>
      <div class="stats-group">
        <el-statistic title="累计交易数量" :value="orders.length" />
      </div>
    </div>

    <el-card shadow="never" class="table-card">
      <el-table 
        v-loading="loading" 
        :data="orders" 
        style="width: 100%"
        :header-cell-style="{ background: '#f8fafc', color: '#64748b' }"
      >
        <el-table-column prop="orderId" label="订单编号" width="100" />
        
        <el-table-column label="资产详情" min-width="250">
          <template #default="scope">
            <div class="asset-info">
              <div class="asset-icon" :class="scope.row.assetType.toLowerCase()">
                <el-icon :size="20">
                  <Document v-if="scope.row.assetType.toLowerCase() === 'pdf'" />
                  <Collection v-else />
                </el-icon>
              </div>
              <div class="asset-text">
                <div class="name">{{ scope.row.assetName }}</div>
                <div class="type">类型: {{ scope.row.assetType.toUpperCase() }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="成交价格" width="160">
          <template #default="scope">
            <div class="price-box">
              <span class="price">{{ formatPrice(scope.row.assetPrice) }}</span>
              <span class="unit">{{ scope.row.priceUnit }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="质量评分" width="120">
          <template #default="scope">
            <el-rate
              v-model="scope.row.qualityScore"
              disabled
              show-score
              text-color="#ff9900"
              score-template="{value}"
            />
          </template>
        </el-table-column>

        <el-table-column label="资产哈希" min-width="200">
          <template #default="scope">
            <div class="hash-cell">
              <el-tooltip :content="scope.row.fileHash" placement="top">
                <span class="hash-text">{{ shortenHash(scope.row.fileHash) }}</span>
              </el-tooltip>
              <el-button link :icon="CopyDocument" @click="copyHash(scope.row.fileHash)"></el-button>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="createTime" label="交易时间" width="180">
          <template #default="scope">
            <div class="time-cell">
              <el-icon><Clock /></el-icon>
              <span>{{ formatDate(scope.row.createTime) }}</span>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getMyOrders } from '../../api/order';
import { 
  Document, 
  Collection, 
  CopyDocument, 
  Clock 
} from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import dayjs from 'dayjs';

const orders = ref<any[]>([]);
const loading = ref(false);

const fetchOrders = async () => {
  loading.value = true;
  try {
    const data = await getMyOrders();
    orders.value = data as any;
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const formatPrice = (price: number) => {
  return price.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
};

const shortenHash = (hash: string) => {
  if (!hash) return '-';
  return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
};

const copyHash = (hash: string) => {
  navigator.clipboard.writeText(hash).then(() => {
    ElMessage.success('哈希已复制到剪贴板');
  });
};

onMounted(() => {
  fetchOrders();
});
</script>

<style scoped>
.orders-container {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 32px;
}

.header-content h1 {
  font-size: 28px;
  color: #0f172a;
  margin: 0 0 8px;
}

.header-content p {
  color: #64748b;
  margin: 0;
}

.table-card {
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.asset-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.asset-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.asset-icon.pdf {
  background-color: #fee2e2;
  color: #ef4444;
}

.asset-icon:not(.pdf) {
  background-color: #e0e7ff;
  color: #4f46e5;
}

.asset-text .name {
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 2px;
}

.asset-text .type {
  font-size: 12px;
  color: #94a3b8;
}

.price-box {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price {
  font-family: 'Monaco', monospace;
  font-weight: 700;
  color: #0f172a;
  font-size: 16px;
}

.unit {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
}

.hash-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hash-text {
  font-family: 'Monaco', monospace;
  color: #64748b;
  font-size: 13px;
  background: #f1f5f9;
  padding: 2px 6px;
  border-radius: 4px;
}

.time-cell {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #64748b;
}

.parties {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

:deep(.el-rate__text) {
  font-size: 13px;
  font-weight: 600;
}
</style>
