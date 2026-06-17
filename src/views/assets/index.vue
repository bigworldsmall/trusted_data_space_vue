<template>
  <div class="assets-container">
    <div class="assets-header">
      <div class="header-content">
        <h1>{{ isAdmin ? '全网资产管理' : '我的资产仓库' }}</h1>
        <p>{{ isAdmin ? '系统所有已上传的数据资产概览与管理。' : '管理您上传的所有数据资产，查看审核状态及交易统计。' }}</p>
      </div>
      <el-button type="primary" :icon="Upload" @click="uploadDialogVisible = true">上传新资产</el-button>
    </div>

    <el-row :gutter="24">
      <el-col :span="24">
        <el-card shadow="never" class="table-card">
          <el-table 
            v-loading="loading" 
            :data="assets" 
            style="width: 100%"
            :header-cell-style="{ background: '#f8fafc' }"
          >
            <el-table-column prop="assetId" label="资产编号" width="100" />
            <el-table-column prop="assetName" label="资产名称">
              <template #default="scope">
                <div class="asset-name-cell">
                  <el-icon><component :is="getIcon(scope.row.assetType)" /></el-icon>
                  <span>{{ scope.row.assetName }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="assetType" label="类型" width="120">
              <template #default="scope">
                <el-tag :type="getTagType(scope.row.assetType)" effect="plain">{{ scope.row.assetType }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="price" label="定价" width="150">
              <template #default="scope">
                <span class="price-text">{{ scope.row.price }} {{ scope.row.priceUnit }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="120">
              <template #default="scope">
                <el-tag :type="scope.row.status === 1 ? 'success' : 'warning'" round>
                  {{ scope.row.status === 1 ? '已发布' : '待审核' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="上传时间" width="180" />
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="scope">
                <el-button link type="primary" @click="handleDetail(scope.row)">详情</el-button>
                <el-button link type="danger" @click="handleDelete(scope.row)">下架</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- Upload Dialog -->
    <el-dialog v-model="uploadDialogVisible" title="上传数据资产" width="550px" destroy-on-close>
      <el-form :model="uploadForm" label-position="top" class="upload-form">
        <el-form-item label="资产名称" required>
          <el-input v-model="uploadForm.assetName" placeholder="例如：2026年交通流历史数据集" />
        </el-form-item>
        <el-form-item label="数据描述">
          <el-input 
            v-model="uploadForm.assetDescription" 
            type="textarea" 
            :rows="3" 
            placeholder="请简要描述该数据资产的主要内容、格式及用途..." 
          />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="资产类型" required>
              <el-select v-model="uploadForm.assetType" placeholder="请选择" style="width: 100%">
                <el-option label="数据集" value="dataset" />
                <el-option label="算法模型" value="model" />
                <el-option label="研究文档" value="document" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="定价 (点数)" required>
              <el-input-number v-model="uploadForm.price" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="文件上传" required>
          <el-upload
            class="upload-area"
            drag
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
            :limit="1"
          >
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或 <em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                支持 zip, csv, json 等格式，文件大小不超过 500MB
              </div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleUpload" :loading="uploading">确认上传</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { Upload, UploadFilled } from '@element-plus/icons-vue';
import { getAssetList, getMyAssets, uploadAsset, deleteAsset } from '../../api/asset';
import { useUserStore } from '../../store/user';
import { ElMessage, ElMessageBox } from 'element-plus';

const userStore = useUserStore();
const assets = ref<any[]>([]);
const loading = ref(false);
const uploadDialogVisible = ref(false);
const uploading = ref(false);

const isAdmin = computed(() => userStore.roles.includes('ADMIN'));

const uploadForm = ref({
  assetName: '',
  assetDescription: '',
  assetType: '',
  price: 0,
  priceUnit: 'CNY',
});
const selectedFile = ref<File | null>(null);

const fetchAssets = async () => {
  loading.value = true;
  try {
    const data = isAdmin.value ? await getAssetList() : await getMyAssets();
    assets.value = data as any;
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const getIcon = (type: string) => {
  if (type === 'dataset') return 'DataAnalysis';
  if (type === 'model') return 'Cpu';
  return 'Files';
};

const getTagType = (type: string) => {
  if (type === 'dataset') return 'primary';
  if (type === 'model') return 'warning';
  return 'success';
};

const handleFileChange = (file: any) => {
  selectedFile.value = file.raw;
};

const handleUpload = async () => {
  if (!uploadForm.value.assetName || !uploadForm.value.assetType || !selectedFile.value) {
    ElMessage.warning('请填写完整信息并选择文件');
    return;
  }
  uploading.value = true;
  try {
    const formData = new FormData();
    formData.append('assetName', uploadForm.value.assetName);
    formData.append('assetDescription', uploadForm.value.assetDescription);
    formData.append('assetType', uploadForm.value.assetType);
    formData.append('price', uploadForm.value.price.toString());
    formData.append('priceUnit', uploadForm.value.priceUnit);
    formData.append('file', selectedFile.value);

    await uploadAsset(formData);
    ElMessage.success('资产上传成功，请等待审核上链');
    uploadDialogVisible.value = false;
    fetchAssets();
  } catch (error) {
    console.error(error);
  } finally {
    uploading.value = false;
  }
};

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确定要下架并删除该资产吗？该操作不可撤销。', '下架确认', { 
    type: 'warning',
    confirmButtonText: '确认下架',
    cancelButtonText: '取消',
    roundButton: true
  }).then(async () => {
    try {
      await deleteAsset(row.assetId);
      ElMessage.success('资产已下架');
      fetchAssets();
    } catch (error) {
      console.error(error);
    }
  });
};

const handleDetail = (_row: any) => {
    ElMessage.info('正在开发中...');
};

onMounted(() => {
  fetchAssets();
});
</script>

<style scoped>
.assets-container {
  max-width: 1400px;
  margin: 0 auto;
}

.assets-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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
  padding: 8px;
}

.asset-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #1e293b;
  font-weight: 500;
}

.asset-name-cell .el-icon {
  color: #4f46e5;
  font-size: 18px;
}

.price-text {
  font-family: 'Monaco', monospace;
  font-weight: 600;
  color: #0f172a;
}

.upload-area {
  width: 100%;
}

:deep(.el-upload-dragger) {
  padding: 30px 20px;
  border: 2px dashed #e2e8f0;
  background-color: #f8fafc;
}

:deep(.el-upload-dragger:hover) {
  border-color: var(--primary-color);
}

.upload-form .el-form-item {
  margin-bottom: 24px;
}
</style>
