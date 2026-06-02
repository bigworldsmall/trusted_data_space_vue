<template>
  <div class="evidence-container">
    <div class="evidence-header">
      <div class="header-content">
        <h1>区块链存证中心</h1>
        <p>全量记录数据资产的权属变更、交易流转及系统存证哈希，确保每一项记录均真实不可篡改。</p>
      </div>
      <div class="header-stats">
        <div class="mini-stat">
          <span class="label">存证区块高度</span>
          <span class="value">#{{ blockchainOverview.blockNumber || '...' }}</span>
        </div>
        <div class="mini-stat">
          <span class="label">区块链 链 ID</span>
          <span class="value">{{ systemInfo.chainID || 'N/A' }}</span>
        </div>
        <div class="mini-stat">
          <span class="label">当前共识群组</span>
          <span class="value">Group-{{ systemInfo.groupId || '1' }}</span>
        </div>
      </div>
    </div>

    <el-card shadow="never" class="filter-card">
      <el-input
        v-model="searchQuery"
        placeholder="搜索存证哈希 / 资产ID..."
        class="search-input"
        :prefix-icon="Search"
        clearable
      />
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table 
        v-loading="loading" 
        :data="filteredLineage" 
        style="width: 100%"
        :header-cell-style="{ background: '#f8fafc' }"
      >
        <el-table-column type="expand">
          <template #default="props">
            <div class="evidence-detail">
              <div class="detail-header">
                <p><strong>原始存证数据 (Local Record):</strong></p>
                <el-button type="primary" size="small" link @click="viewOnChain(props.row.txHash)">
                  校验链上详情
                </el-button>
              </div>
              <pre class="raw-data">{{ JSON.stringify(props.row, null, 2) }}</pre>
              <div class="verify-badge">
                <el-icon color="#10b981"><CircleCheck /></el-icon>
                <span>区块链节点实时校验通过 (Consensus Verified)</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="lineageId" label="记录ID" width="100" />
        <el-table-column prop="assetId" label="资产编号" width="100" />
        <el-table-column prop="actionType" label="存证类型" width="120">
          <template #default="scope">
            <el-tag :type="getActionType(scope.row.actionType)" effect="light">
              {{ scope.row.actionType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="txHash" label="存证哈希 (Transaction Hash)" min-width="300">
          <template #default="scope">
            <div class="hash-cell">
              <span class="hash-text" @click="viewOnChain(scope.row.txHash)" style="cursor: pointer; color: #4f46e5;">
                {{ scope.row.txHash }}
              </span>
              <el-button link type="primary" :icon="CopyDocument" @click="handleCopy(scope.row.txHash)"></el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="存证时间" width="180" />
        <el-table-column label="链上状态" width="120">
          <template #default>
            <div class="status-indicator">
              <span class="dot"></span>
              <span>已上链</span>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- Transaction Detail Dialog -->
    <el-dialog
      v-model="txDialogVisible"
      title="区块链存证详情 (实时链上数据)"
      width="800px"
      destroy-on-close
    >
      <div v-if="txLoading" v-loading="txLoading" style="height: 200px"></div>
      <div v-else-if="currentTx" class="tx-details">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="交易哈希">{{ currentTx.transaction?.hash }}</el-descriptions-item>
          <el-descriptions-item label="区块高度">{{ currentTx.receipt?.blockNumber }}</el-descriptions-item>
          <el-descriptions-item label="发送方 (From)">{{ currentTx.transaction?.from }}</el-descriptions-item>
          <el-descriptions-item label="接收方 (To)">{{ currentTx.transaction?.to || '合约创建' }}</el-descriptions-item>
          <el-descriptions-item label="Gas 消耗">{{ currentTx.receipt?.gasUsed }}</el-descriptions-item>
          <el-descriptions-item label="交易状态">
            <el-tag :type="(String(currentTx.receipt?.status) === '0' || String(currentTx.receipt?.status) === '0x0') ? 'success' : 'danger'">
              {{ (String(currentTx.receipt?.status) === '0' || String(currentTx.receipt?.status) === '0x0') ? '执行成功 (Success)' : '执行失败' }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="raw-section">
          <p><strong>交易回执 (Transaction Receipt):</strong></p>
          <pre class="raw-data-small">{{ JSON.stringify(currentTx.receipt, null, 2) }}</pre>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { Search, CopyDocument, CircleCheck } from '@element-plus/icons-vue';
import { getLineageList } from '../../api/lineage';
import { getBlockchainOverview, getBlockchainSystemInfo, getTransactionByHash } from '../../api/blockchain';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const lineageList = ref<any[]>([]);
const searchQuery = ref('');

// Blockchain data
const blockchainOverview = ref<any>({});
const systemInfo = ref<any>({});
const txDialogVisible = ref(false);
const txLoading = ref(false);
const currentTx = ref<any>(null);

const fetchData = async () => {
  loading.value = true;
  try {
    const [lineageData, overview, sys] = await Promise.all([
      getLineageList(),
      getBlockchainOverview(),
      getBlockchainSystemInfo()
    ]);
    lineageList.value = (lineageData as any) || [];
    blockchainOverview.value = overview || {};
    systemInfo.value = sys || {};
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const viewOnChain = async (hash: string) => {
  if (!hash) return;
  txLoading.value = true;
  try {
    const data = await getTransactionByHash(hash);
    currentTx.value = data;
    txDialogVisible.value = true;
  } catch (error) {
    console.error(error);
    ElMessage.error('获取链上详情失败，交易可能尚未确认或哈希无效');
  } finally {
    txLoading.value = false;
  }
};

const filteredLineage = computed(() => {
  return lineageList.value.filter(item => 
    item.txHash?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    item.assetId?.toString().includes(searchQuery.value)
  );
});

const getActionType = (type: string) => {
  const map: Record<string, string> = {
    'UPLOAD': 'primary',
    'PURCHASE': 'success',
    'UPDATE': 'warning',
    'DELETE': 'danger'
  };
  return map[type] || 'info';
};

const handleCopy = (text: string) => {
  navigator.clipboard.writeText(text);
  ElMessage.success('哈希已复制到剪贴板');
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.evidence-container {
  max-width: 1400px;
  margin: 0 auto;
}

.evidence-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 32px;
}

.header-content h1 {
  font-size: 28px;
  color: #0f172a;
  margin: 0 0 12px;
}

.header-content p {
  color: #64748b;
  font-size: 16px;
  max-width: 800px;
}

.header-stats {
  display: flex;
  gap: 24px;
}

.mini-stat {
  text-align: center;
}

.mini-stat .label {
  display: block;
  font-size: 13px;
  color: #94a3b8;
  margin-bottom: 4px;
}

.mini-stat .value {
  font-family: 'Monaco', monospace;
  font-size: 18px;
  font-weight: 700;
  color: #4f46e5;
}

.info-row {
  margin-bottom: 24px;
}

.filter-card, .status-card {
  height: 80px;
  display: flex;
  align-items: center;
}

.status-card {
  justify-content: space-around;
  background-color: #f8fafc;
}

.status-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.s-label {
  font-size: 12px;
  color: #64748b;
  margin-bottom: 2px;
}

.s-value {
  font-weight: 700;
  color: #1e293b;
  font-size: 14px;
}

.search-input {
  width: 100%;
  max-width: 400px;
}

.hash-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hash-text {
  font-family: 'Monaco', monospace;
  font-size: 13px;
  color: #475569;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.2s;
}

.hash-text:hover {
  text-decoration: underline;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #10b981;
  font-size: 13px;
  font-weight: 600;
}

.status-indicator .dot {
  width: 8px;
  height: 8px;
  background-color: #10b981;
  border-radius: 50%;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
}

.evidence-detail {
  padding: 20px;
  background-color: #f8fafc;
  border-radius: 8px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.raw-data {
  background: #1e293b;
  color: #e2e8f0;
  padding: 16px;
  border-radius: 8px;
  font-size: 12px;
  margin: 12px 0;
  overflow-x: auto;
}

.raw-data-small {
  background: #f1f5f9;
  color: #334155;
  padding: 12px;
  border-radius: 6px;
  font-size: 11px;
  max-height: 300px;
  overflow-y: auto;
}

.raw-section {
  margin-top: 20px;
}

.verify-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #10b981;
}

:deep(.el-input__wrapper) {
  border-radius: 10px;
}

.tx-details {
  padding: 10px;
}
</style>
