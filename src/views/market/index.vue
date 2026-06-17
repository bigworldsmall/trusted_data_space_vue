<template>
  <div class="market-container">
    <div class="market-header">
      <div class="header-content">
        <h1>数据资产市场</h1>
        <p>探索并获取高质量、经过验证的数据资产，助力您的科研与决策。</p>
      </div>
      <div class="header-actions">
        <el-input
          v-model="searchQuery"
          placeholder="按名称或类型搜索..."
          class="search-bar"
          :prefix-icon="Search"
          clearable
        />
        <el-select v-model="filterType" placeholder="资产类别" class="type-select" clearable>
          <el-option label="数据集" value="dataset" />
          <el-option label="算法模型" value="model" />
          <el-option label="研究文档" value="document" />
        </el-select>
      </div>
    </div>

    <div v-loading="loading" class="market-body">
      <el-row :gutter="24" class="asset-grid">
        <el-col
          v-for="asset in filteredAssets"
          :key="asset.assetId"
          :xs="24" :sm="12" :md="8" :lg="6"
        >
          <el-card :body-style="{ padding: '0px' }" class="asset-card" hoverable>
            <div class="asset-banner" :style="{ background: getBannerGradient(asset.assetType) }">
              <div class="asset-badge">{{ asset.assetType }}</div>
              <el-icon :size="48" color="#fff"><component :is="getIcon(asset.assetType)" /></el-icon>
            </div>
            
            <div class="asset-details">
              <h3 class="asset-title">{{ asset.assetName }}</h3>
              <p class="asset-desc">{{ asset.assetDescription }}</p>
              
              <div class="asset-meta">
                <div class="meta-item">
                  <el-icon><User /></el-icon>
                  <span>提供方: {{ asset.ownerName || '官方机构' }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><Timer /></el-icon>
                  <span>发布时间: {{ formatDate(asset.createTime) }}</span>
                </div>
              </div>

              <div class="asset-action-row">
                <div class="price-box">
                  <span class="currency">{{ asset.priceUnit }}</span>
                  <span class="amount">{{ asset.price }}</span>
                </div>
                <el-button type="primary" round @click="handlePurchase(asset)">立即获取</el-button>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-empty v-if="filteredAssets.length === 0" description="未找到符合条件的资产" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { Search, User, Timer } from '@element-plus/icons-vue';
import { getAssetList } from '../../api/asset';
import { purchaseAsset } from '../../api/order';
import { ElMessage, ElMessageBox } from 'element-plus';
import dayjs from 'dayjs';

const assets = ref<any[]>([]);
const searchQuery = ref('');
const filterType = ref('');
const loading = ref(false);

const formatDate = (date: string) => {
  if (!date) return '-';
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
};

const fetchAssets = async () => {
  loading.value = true;
  try {
    const data = await getAssetList();
    assets.value = data as any;
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const filteredAssets = computed(() => {
  return assets.value.filter(asset => {
    const matchName = asset.assetName.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchType = !filterType.value || asset.assetType === filterType.value;
    return matchName && matchType;
  });
});

const getIcon = (type: string) => {
  if (type === 'dataset') return 'DataAnalysis';
  if (type === 'model') return 'Cpu';
  return 'Files';
};

const getBannerGradient = (type: string) => {
  if (type === 'dataset') return 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)';
  if (type === 'model') return 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)';
  return 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)';
};

const handlePurchase = (asset: any) => {
  ElMessageBox.confirm(
    `您确定要获取 "${asset.assetName}" 吗？该操作将消耗相应点数并上链存证。`,
    '确认交易',
    {
      confirmButtonText: '确认购买',
      cancelButtonText: '取消',
      type: 'info',
      roundButton: true,
    }
  ).then(async () => {
    try {
      await purchaseAsset(asset.assetId);
      ElMessage.success('交易已提交，区块链正在确认中...');
    } catch (error) {
      console.error(error);
    }
  });
};

onMounted(() => {
  fetchAssets();
});
</script>

<style scoped>
.market-container {
  max-width: 1400px;
  margin: 0 auto;
}

.market-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 32px;
}

.header-content h1 {
  font-size: 32px;
  color: #0f172a;
  margin: 0 0 12px;
}

.header-content p {
  color: #64748b;
  margin: 0;
  font-size: 16px;
}

.header-actions {
  display: flex;
  gap: 16px;
}

.search-bar {
  width: 300px;
}

.type-select {
  width: 160px;
}

.asset-card {
  margin-bottom: 32px;
  overflow: hidden;
}

.asset-card:hover {
  transform: translateY(-8px);
}

.asset-banner {
  height: 140px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.asset-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(255,255,255,0.2);
  backdrop-filter: blur(4px);
  color: #fff;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.asset-details {
  padding: 20px;
}

.asset-title {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.asset-desc {
  font-size: 14px;
  color: #64748b;
  line-height: 1.5;
  margin-bottom: 20px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.asset-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f1f5f9;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #94a3b8;
}

.asset-action-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-box {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price-box .currency {
  font-size: 14px;
  font-weight: 600;
  color: #64748b;
}

.price-box .amount {
  font-size: 24px;
  font-weight: 800;
  color: #0f172a;
}

:deep(.el-input__wrapper), :deep(.el-select .el-input__wrapper) {
  background-color: #fff;
  border: 1px solid #e2e8f0;
  box-shadow: none !important;
  border-radius: 10px;
}
</style>
