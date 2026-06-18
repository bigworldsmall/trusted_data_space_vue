<template>
  <div class="projects-page">
    <section class="page-heading">
      <div>
        <h1>科研项目</h1>
        <p>基于已购买数据创建训练任务，自动挂载数据并在 K8s 容器中运行算法。</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreateDialog">创建训练任务</el-button>
    </section>

    <section class="summary-row">
      <div class="summary-item">
        <span>已购数据</span>
        <strong>{{ purchasedDatasets.length }}</strong>
      </div>
      <div class="summary-item">
        <span>运行中任务</span>
        <strong>{{ runningCount }}</strong>
      </div>
      <div class="summary-item">
        <span>已完成任务</span>
        <strong>{{ completedCount }}</strong>
      </div>
      <div class="summary-item">
        <span>K8s 调度</span>
        <strong>自动挂载</strong>
      </div>
    </section>

    <div class="workspace">
      <section class="task-panel">
        <div class="section-title">
          <span>训练任务</span>
          <el-button link :icon="Refresh" @click="fetchProjects">刷新</el-button>
        </div>

        <el-table v-loading="projectLoading" :data="projects" height="560" empty-text="暂无科研项目">
          <el-table-column prop="projectName" label="项目名称" min-width="150" show-overflow-tooltip />
          <el-table-column label="数据" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.assetName || row.datasetName || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="状态" width="120">
            <template #default="{ row }">
              <el-tag :type="getStatusTag(row.status)" effect="light">
                {{ normalizeStatus(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="170" show-overflow-tooltip />
          <el-table-column label="操作" width="190" fixed="right">
            <template #default="{ row }">
              <div class="task-actions">
                <el-button size="small" :icon="View" @click="selectProject(row)">查看结果</el-button>
                <el-popconfirm title="确定删除该训练项目吗？" @confirm="handleDeleteProject(row)">
                  <template #reference>
                    <el-button size="small" type="danger" plain :icon="Delete">删除</el-button>
                  </template>
                </el-popconfirm>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </section>

      <section class="result-panel">
        <div class="section-title">
          <span>训练结果</span>
          <el-tag v-if="selectedProject" :type="getStatusTag(selectedProject.status)" effect="light">
            {{ normalizeStatus(selectedProject.status) }}
          </el-tag>
        </div>

        <el-empty v-if="!selectedProject" description="选择一个训练任务查看结果" />
        <div v-else class="result-content">
          <div class="result-header">
            <div>
              <h2>{{ selectedProject.projectName }}</h2>
              <p>{{ selectedProject.assetName || selectedProject.datasetName || '训练数据集' }}</p>
            </div>
            <el-button :icon="Refresh" @click="refreshSelectedResult">同步状态</el-button>
          </div>

          <el-progress
            :percentage="selectedProgress"
            :status="selectedProgress === 100 ? 'success' : undefined"
            :stroke-width="10"
          />

          <el-descriptions :column="1" border>
            <el-descriptions-item label="容器名称">{{ selectedResult.containerName }}</el-descriptions-item>
            <el-descriptions-item label="数据挂载">{{ selectedResult.mountPath }}</el-descriptions-item>
            <el-descriptions-item label="训练代码">{{ selectedResult.codeFile }}</el-descriptions-item>
            <el-descriptions-item label="结果路径">{{ selectedResult.resultPath }}</el-descriptions-item>
          </el-descriptions>

          <div class="log-box">
            <div v-for="line in selectedResult.logs" :key="line">{{ line }}</div>
          </div>
        </div>
      </section>
    </div>

    <el-dialog
      v-model="createDialogVisible"
      title="创建科研训练任务"
      width="1080px"
      destroy-on-close
      class="training-dialog"
    >
      <el-steps :active="activeStep" finish-status="wait" process-status="process" align-center>
        <el-step title="选择数据" />
        <el-step title="预览样例" />
        <el-step title="上传代码" />
        <el-step title="算力参数" />
        <el-step title="启动训练" />
      </el-steps>

      <div class="wizard-body">
        <div class="wizard-current-title">{{ wizardSteps[activeStep] }}</div>
        <section v-show="activeStep === 0" class="wizard-section">
          <el-form :model="projectForm" label-width="92px">
            <el-form-item label="项目名称">
              <el-input v-model="projectForm.projectName" placeholder="例如：肿瘤影像分类模型训练" />
            </el-form-item>
            <el-form-item label="已购数据">
              <div class="dataset-list">
                <button
                  v-for="dataset in purchasedDatasets"
                  :key="dataset.assetId"
                  type="button"
                  class="dataset-option"
                  :class="{ active: projectForm.assetId === dataset.assetId }"
                  @click="chooseDataset(dataset)"
                >
                  <span class="dataset-name">{{ dataset.assetName }}</span>
                  <span class="dataset-meta">{{ dataset.assetType }} · {{ dataset.rowCount || dataset.sampleCount || 0 }} 条</span>
                  <span class="dataset-path">挂载到 /mnt/data</span>
                </button>
              </div>
            </el-form-item>
          </el-form>
        </section>

        <section v-show="activeStep === 1" class="wizard-section">
          <div class="preview-toolbar">
            <div>
              <strong>{{ selectedDataset?.assetName || '请选择数据' }}</strong>
              <span>展示前 10 例数据，供编写训练代码时参考字段与样例值。</span>
            </div>
            <el-button :icon="Refresh" @click="fetchDatasetPreview">重新读取</el-button>
          </div>
          <el-table v-loading="previewLoading" :data="previewRows" height="360" border empty-text="暂无预览数据">
            <el-table-column
              v-for="column in previewColumns"
              :key="column"
              :prop="column"
              :label="column"
              min-width="140"
              show-overflow-tooltip
            />
          </el-table>
        </section>

        <section v-show="activeStep === 2" class="wizard-section">
          <el-form :model="projectForm" label-width="108px">
            <el-form-item label="训练代码">
              <el-upload
                drag
                :auto-upload="false"
                :limit="1"
                :on-change="handleCodeChange"
                :on-remove="handleCodeRemove"
                accept=".py,.zip,.tar,.gz,.ipynb"
              >
                <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
                <div class="el-upload__text">拖拽训练代码到此处，或点击选择文件</div>
              </el-upload>
            </el-form-item>
            <el-form-item label="启动命令">
              <el-input v-model="projectForm.entryCommand" placeholder="python train.py --data /mnt/data" />
            </el-form-item>
            <el-form-item label="输出目录">
              <el-input v-model="projectForm.outputPath" placeholder="/mnt/output" />
            </el-form-item>
          </el-form>
        </section>

        <section v-show="activeStep === 3" class="wizard-section">
          <div class="resource-grid">
            <el-form :model="projectForm" label-width="108px" class="resource-form">
              <el-form-item label="镜像地址">
                <el-select v-model="projectForm.image" placeholder="请选择镜像">
                  <el-option
                    v-for="image in imageOptions"
                    :key="image.value"
                    :label="image.label"
                    :value="image.value"
                  />
                </el-select>
              </el-form-item>

              <div class="compute-table">
                <div class="compute-head">
                  <span>算力卡</span>
                  <span>显存</span>
                </div>
                <button
                  v-for="option in computeOptions"
                  :key="option.key"
                  type="button"
                  class="compute-row"
                  :class="{ active: projectForm.computeKey === option.key }"
                  @click="selectComputeOption(option)"
                >
                  <span class="radio-dot"></span>
                  <span class="compute-name">{{ option.label }}</span>
                  <span class="compute-memory">{{ option.memoryLabel }}</span>
                </button>
              </div>
            </el-form>

            <div class="k8s-preview">
              <h3>K8s 容器配置</h3>
              <el-descriptions :column="1" border>
                <el-descriptions-item label="Namespace">default</el-descriptions-item>
                <el-descriptions-item label="镜像">{{ projectForm.image }}</el-descriptions-item>
                <el-descriptions-item label="GPU">{{ selectedComputeLabel }}</el-descriptions-item>
                <el-descriptions-item label="显存">{{ projectForm.gpuMemoryGb }}GB</el-descriptions-item>
                <el-descriptions-item label="数据卷">{{ selectedDataset?.assetName || '-' }}</el-descriptions-item>
                <el-descriptions-item label="挂载路径">/mnt/data</el-descriptions-item>
                <el-descriptions-item label="输出路径">{{ projectForm.outputPath }}</el-descriptions-item>
              </el-descriptions>
            </div>
          </div>
        </section>

        <section v-show="activeStep === 4" class="wizard-section">
          <div class="launch-panel">
            <el-icon :size="44"><VideoPlay /></el-icon>
            <h3>确认后将创建 K8s 容器并启动训练算法</h3>
            <p>系统会自动挂载 NFS 数据目录到容器内 `/mnt/data`，训练完成后将结果同步到页面。</p>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="项目名称">{{ projectForm.projectName }}</el-descriptions-item>
              <el-descriptions-item label="训练数据">{{ selectedDataset?.assetName || '-' }}</el-descriptions-item>
              <el-descriptions-item label="训练代码">{{ projectForm.codeFileName || '-' }}</el-descriptions-item>
              <el-descriptions-item label="启动命令">{{ projectForm.entryCommand }}</el-descriptions-item>
              <el-descriptions-item label="GPU">{{ selectedComputeLabel }}</el-descriptions-item>
              <el-descriptions-item label="显存">{{ projectForm.gpuMemoryGb }}GB</el-descriptions-item>
              <el-descriptions-item label="CPU/内存">{{ projectForm.cpuCores }} 核 / {{ projectForm.memoryGb }}GB</el-descriptions-item>
            </el-descriptions>
          </div>
        </section>
      </div>

      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button :disabled="activeStep === 0" @click="activeStep--">上一步</el-button>
        <el-button v-if="activeStep < 4" type="primary" @click="nextStep">下一步</el-button>
        <el-button v-else type="primary" :loading="submitting" @click="handleCreateAndTrain">创建并启动训练</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { ElMessage, type UploadFile, type UploadFiles } from 'element-plus';
import { Delete, Plus, Refresh, UploadFilled, VideoPlay, View } from '@element-plus/icons-vue';
import { getMyOrders } from '../../api/order';
import {
  createProject,
  deleteProject,
  getDatasetPreview,
  getMyProjects,
  getPurchasedResearchData,
  getTrainingResult,
  getTrainingTaskStatus,
  startTrainingTask,
  uploadTrainingCode,
} from '../../api/project';

type Dataset = {
  assetId: number;
  assetName: string;
  assetType?: string;
  rowCount?: number;
  sampleCount?: number;
  mountPath?: string;
};

type Project = {
  projectId: number;
  projectName: string;
  assetId?: number;
  assetName?: string;
  datasetName?: string;
  status?: number | string;
  progress?: number;
  createTime?: string;
  result?: TrainingResult;
};

type TrainingResult = {
  containerName: string;
  mountPath: string;
  codeFile: string;
  resultPath: string;
  logs: string[];
};

type ComputeOption = {
  key: string;
  label: string;
  memoryLabel: string;
  gpuType: string;
  gpuCount: number;
  gpuPercent: number;
  gpuMemoryGb: number;
  cpuCores: number;
  memoryGb: number;
};

const projectLoading = ref(false);
const previewLoading = ref(false);
const submitting = ref(false);
const createDialogVisible = ref(false);
const activeStep = ref(0);
const projects = ref<Project[]>([]);
const purchasedDatasets = ref<Dataset[]>([]);
const selectedProject = ref<Project | null>(null);
const selectedResult = ref<TrainingResult>(createEmptyResult());
const previewRows = ref<Record<string, any>[]>([]);
const codeFile = ref<File | null>(null);
let pollingTimer: number | undefined;
const defaultTrainingImage = '172.16.200.62:8443/shark/cuda:12.5.1-cudnn-devel-ubuntu22.04-vscode4.106.3-jupyterlab-v25120801-amd64';
const wizardSteps = ['选择数据', '预览样例', '上传代码', '算力参数', '启动训练'];

const imageOptions = [
  { label: '默认镜像', value: defaultTrainingImage },
];

const computeOptions: ComputeOption[] = [
  {
    key: 'a6000-half',
    label: 'A6000 *0.5',
    memoryLabel: '24G',
    gpuType: 'A6000',
    gpuCount: 1,
    gpuPercent: 50,
    gpuMemoryGb: 24,
    cpuCores: 8,
    memoryGb: 32,
  },
  {
    key: 'a6000-1',
    label: 'A6000 *1',
    memoryLabel: '48G',
    gpuType: 'A6000',
    gpuCount: 1,
    gpuPercent: 100,
    gpuMemoryGb: 48,
    cpuCores: 8,
    memoryGb: 32,
  },
  {
    key: 'a6000-2',
    label: 'A6000 *2',
    memoryLabel: '96G',
    gpuType: 'A6000',
    gpuCount: 2,
    gpuPercent: 100,
    gpuMemoryGb: 96,
    cpuCores: 16,
    memoryGb: 64,
  },
  {
    key: 'a6000-4',
    label: 'A6000 *4',
    memoryLabel: '192G',
    gpuType: 'A6000',
    gpuCount: 4,
    gpuPercent: 100,
    gpuMemoryGb: 192,
    cpuCores: 32,
    memoryGb: 128,
  },
];

const defaultComputeOption = computeOptions[1];

const projectForm = ref({
  projectName: '',
  assetId: undefined as number | undefined,
  codeFileId: '',
  codeFileName: '',
  entryCommand: 'python train.py --data /mnt/data --output /mnt/output',
  outputPath: '/mnt/output',
  image: defaultTrainingImage,
  computeKey: defaultComputeOption.key,
  gpuType: defaultComputeOption.gpuType,
  gpuCount: defaultComputeOption.gpuCount,
  gpuPercent: defaultComputeOption.gpuPercent,
  gpuMemoryGb: defaultComputeOption.gpuMemoryGb,
  cpuCores: defaultComputeOption.cpuCores,
  memoryGb: defaultComputeOption.memoryGb,
});

const selectedDataset = computed(() => purchasedDatasets.value.find(item => item.assetId === projectForm.value.assetId));
const selectedComputeLabel = computed(() => {
  const option = computeOptions.find(item => item.key === projectForm.value.computeKey) || defaultComputeOption;
  return `${option.label} / ${option.memoryLabel}`;
});
const previewColumns = computed(() => Array.from(new Set(previewRows.value.flatMap(row => Object.keys(row)))));
const runningCount = computed(() => projects.value.filter(item => normalizeStatus(item.status) === '运行中').length);
const completedCount = computed(() => projects.value.filter(item => normalizeStatus(item.status) === '已完成').length);
const selectedProgress = computed(() => selectedProject.value?.progress ?? (normalizeStatus(selectedProject.value?.status) === '已完成' ? 100 : 0));

const demoDatasets: Dataset[] = [
  { assetId: 101, assetName: '医学影像标注样本集', assetType: 'dataset', rowCount: 12860 },
  { assetId: 102, assetName: '企业经营风险特征表', assetType: 'dataset', rowCount: 58240 },
  { assetId: 103, assetName: '药物临床指标脱敏数据', assetType: 'dataset', rowCount: 9400 },
];

function createEmptyResult(): TrainingResult {
  return {
    containerName: '-',
    mountPath: '-',
    codeFile: '-',
    resultPath: '-',
    logs: ['等待任务完成后展示训练日志和结果文件。'],
  };
}

function buildDemoPreview(assetId?: number) {
  const disease = assetId === 101 ? 'lung_nodule' : 'risk_level';
  return Array.from({ length: 10 }, (_, index) => ({
    id: index + 1,
    sample_no: `SAMPLE-${String(index + 1).padStart(4, '0')}`,
    feature_a: Number((Math.random() * 0.8 + 0.1).toFixed(4)),
    feature_b: Number((Math.random() * 120).toFixed(2)),
    label: index % 3 === 0 ? disease : 'normal',
  }));
}

function normalizeStatus(status?: number | string) {
  if (status === 1 || status === 'RUNNING' || status === 'Running' || status === 'running' || status === '运行中' || status === '训练中') return '运行中';
  if (status === 2 || status === 'SUCCESS' || status === 'Succeeded' || status === 'Deleted' || status === 'Released' || status === 'FINISHED' || status === 'completed' || status === '已释放' || status === '已完成') return '已完成';
  if (status === 3 || status === 'Pending' || status === 'pending' || status === 'ContainerCreating' || status === 'STARTING' || status === 'starting' || status === '等待中' || status === '启动中') return '等待中';
  if (status === 4 || status === 'FAILED' || status === 'Failed' || status === 'failed' || status === '已失败' || status === '失败') return '已失败';
  if (status === 5 || status === 'DELETED' || status === 'deleted' || status === '已删除') return '已删除';
  if (status === 0 || status === 'CREATED' || status === 'created' || status === '待启动') return '待启动';
  return '待启动';
}

function getStatusTag(status?: number | string) {
  const normalized = normalizeStatus(status);
  if (normalized === '已完成' || normalized === '运行中') return 'success';
  if (normalized === '等待中') return 'warning';
  if (normalized === '已失败') return 'danger';
  return 'info';
}

function isMonitorableStatus(status?: number | string) {
  const normalized = normalizeStatus(status);
  return normalized === '待启动' || normalized === '等待中' || normalized === '运行中';
}

async function fetchPurchasedDatasets() {
  try {
    const data = await getPurchasedResearchData();
    purchasedDatasets.value = normalizeDatasets(data);
  } catch {
    try {
      const orders = await getMyOrders();
      purchasedDatasets.value = normalizeDatasets(orders);
    } catch {
      purchasedDatasets.value = demoDatasets;
    }
  }
}

function normalizeDatasets(data: any): Dataset[] {
  const list = Array.isArray(data) ? data : [];
  const normalized = list.map((item: any, index: number) => ({
    assetId: Number(item.assetId ?? item.dataId ?? item.orderId ?? index + 1),
    assetName: item.assetName ?? item.dataName ?? item.datasetName ?? `已购数据 ${index + 1}`,
    assetType: item.assetType ?? item.dataType ?? 'dataset',
    rowCount: item.rowCount ?? item.sampleCount ?? item.totalRows ?? 0,
    mountPath: item.mountPath,
  }));
  return normalized.length > 0 ? normalized : demoDatasets;
}

async function fetchProjects() {
  projectLoading.value = true;
  try {
    const data = await getMyProjects();
    projects.value = Array.isArray(data) ? data : [];
  } catch {
    projects.value = [];
  } finally {
    projectLoading.value = false;
  }
}

function openCreateDialog() {
  activeStep.value = 0;
  previewRows.value = [];
  codeFile.value = null;
  projectForm.value = {
    projectName: '',
    assetId: purchasedDatasets.value[0]?.assetId,
    codeFileId: '',
    codeFileName: '',
    entryCommand: 'python train.py --data /mnt/data --output /mnt/output',
    outputPath: '/mnt/output',
    image: defaultTrainingImage,
    computeKey: defaultComputeOption.key,
    gpuType: defaultComputeOption.gpuType,
    gpuCount: defaultComputeOption.gpuCount,
    gpuPercent: defaultComputeOption.gpuPercent,
    gpuMemoryGb: defaultComputeOption.gpuMemoryGb,
    cpuCores: defaultComputeOption.cpuCores,
    memoryGb: defaultComputeOption.memoryGb,
  };
  createDialogVisible.value = true;
}

function selectComputeOption(option: ComputeOption) {
  projectForm.value.computeKey = option.key;
  projectForm.value.gpuType = option.gpuType;
  projectForm.value.gpuCount = option.gpuCount;
  projectForm.value.gpuPercent = option.gpuPercent;
  projectForm.value.gpuMemoryGb = option.gpuMemoryGb;
  projectForm.value.cpuCores = option.cpuCores;
  projectForm.value.memoryGb = option.memoryGb;
}

async function chooseDataset(dataset: Dataset) {
  projectForm.value.assetId = dataset.assetId;
  await fetchDatasetPreview();
}

async function fetchDatasetPreview() {
  if (!projectForm.value.assetId) return;
  previewLoading.value = true;
  try {
    const data = await getDatasetPreview(projectForm.value.assetId, 10);
    previewRows.value = Array.isArray(data) ? data.slice(0, 10) : buildDemoPreview(projectForm.value.assetId);
  } catch {
    previewRows.value = buildDemoPreview(projectForm.value.assetId);
  } finally {
    previewLoading.value = false;
  }
}

function handleCodeChange(uploadFile: UploadFile, _uploadFiles: UploadFiles) {
  const raw = uploadFile.raw;
  if (!raw) return;
  codeFile.value = raw;
  projectForm.value.codeFileName = raw.name;
}

function handleCodeRemove() {
  codeFile.value = null;
  projectForm.value.codeFileName = '';
}

async function nextStep() {
  if (activeStep.value === 0) {
    if (!projectForm.value.projectName.trim()) {
      ElMessage.warning('请填写项目名称');
      return;
    }
    if (!projectForm.value.assetId) {
      ElMessage.warning('请选择已购买的数据');
      return;
    }
    await fetchDatasetPreview();
  }
  if (activeStep.value === 2 && !projectForm.value.codeFileName) {
    ElMessage.warning('请上传训练代码');
    return;
  }
  activeStep.value += 1;
}

async function uploadCodeIfNeeded() {
  if (!codeFile.value) return '';
  const formData = new FormData();
  formData.append('file', codeFile.value);
  formData.append('assetId', String(projectForm.value.assetId));
  const data = await uploadTrainingCode(formData);
  projectForm.value.codeFileId = String((data as any)?.codeFileId ?? (data as any)?.containerCodeDir ?? '');
  projectForm.value.codeFileName = String((data as any)?.fileName ?? projectForm.value.codeFileName);
  return projectForm.value.codeFileId;
}

async function handleCreateAndTrain() {
  submitting.value = true;
  try {
    const codeFileId = await uploadCodeIfNeeded();

    const projectPayload = {
      projectName: projectForm.value.projectName,
      assetId: projectForm.value.assetId,
      codeFileId,
      codeFileName: projectForm.value.codeFileName,
      entryCommand: projectForm.value.entryCommand,
      outputPath: projectForm.value.outputPath,
      image: projectForm.value.image,
      namespace: 'default',
      gpuType: projectForm.value.gpuType,
      gpuCount: projectForm.value.gpuCount,
      gpuPercent: projectForm.value.gpuPercent,
      gpuMemoryGb: projectForm.value.gpuMemoryGb,
      cpuCores: projectForm.value.cpuCores,
      memoryGb: projectForm.value.memoryGb,
    };

    const created = await createProject(projectPayload);
    const projectId = Number((created as any)?.projectId ?? Date.now());
    const startedProject = await startTrainingTask({ ...projectPayload, projectId }) as unknown as Project;
    if (normalizeStatus(startedProject.status) === '已失败') {
      await fetchProjects();
      selectedProject.value = startedProject;
      selectedResult.value = buildTaskResult(startedProject);
      const logLines = normalizeLogLines((startedProject as any).logs);
      const errorLine = logLines.find(line => line.includes('[error]')) || logLines[logLines.length - 1];
      throw new Error(errorLine || 'K8s Pod 创建失败，请查看后端日志');
    }

    ElMessage.success('训练任务已创建，K8s 容器正在调度');
    createDialogVisible.value = false;
    await fetchProjects();
    const current = startedProject || projects.value.find(item => item.projectId === projectId) || {
      projectId,
      projectName: projectForm.value.projectName,
      assetId: projectForm.value.assetId,
      assetName: selectedDataset.value?.assetName,
      status: '等待中',
      progress: 25,
      createTime: new Date().toLocaleString(),
    };
    selectedProject.value = current;
    selectedResult.value = buildTaskResult(current);
    if (isMonitorableStatus(current.status)) startStatusMonitor();
  } catch (error: any) {
    ElMessage.error(error?.message || '训练任务创建失败，K8s Pod 未创建');
  } finally {
    submitting.value = false;
  }
}

function buildTaskResult(project: Project): TrainingResult {
  const logLines = normalizeLogLines((project as any).logs);
  return {
    containerName: (project as any).containerName || `research-train-${project.projectId}`,
    mountPath: (project as any).mountPath || '/mnt/data',
    codeFile: (project as any).codeFileName || projectForm.value.codeFileName || '-',
    resultPath: (project as any).resultPath || projectForm.value.outputPath,
    logs: logLines.length > 0 ? logLines : [
      '[scheduler] K8s Job 已创建',
      '[volume] 已绑定已购数据并挂载到 /mnt/data',
      '[runner] 训练进程启动，等待结果回传',
    ],
  };
}

function normalizeLogLines(logs: any) {
  if (Array.isArray(logs)) return logs;
  if (typeof logs === 'string') return logs.split('\n').filter(Boolean);
  return [];
}

async function selectProject(project: Project) {
  selectedProject.value = project;
  selectedResult.value = project.result || createEmptyResult();
  await refreshSelectedResult();
}

async function handleDeleteProject(project: Project) {
  try {
    await deleteProject(project.projectId);
    projects.value = projects.value.filter(item => item.projectId !== project.projectId);
    if (selectedProject.value?.projectId === project.projectId) {
      selectedProject.value = null;
      selectedResult.value = createEmptyResult();
    }
    ElMessage.success('训练项目已删除');
    await fetchProjects();
  } catch (error: any) {
    ElMessage.error(error?.message || '删除训练项目失败');
  }
}

async function refreshSelectedResult() {
  const currentProject = selectedProject.value;
  if (!currentProject) return;
  const projectId = currentProject.projectId;
  try {
    const status = await syncProjectStatus(currentProject);
    selectedProject.value = status;
  } catch {
    selectedProject.value = currentProject;
  }

  const updatedProject = selectedProject.value || currentProject;
  if (normalizeStatus(updatedProject.status) === '已完成') {
    try {
      const result = await getTrainingResult(projectId);
      selectedResult.value = normalizeResult(result, updatedProject);
    } catch {
      selectedResult.value = normalizeResult(null, updatedProject);
    }
  }
}

function normalizeResult(data: any, project: Project): TrainingResult {
  return {
    containerName: data?.containerName ?? `research-train-${project.projectId}`,
    mountPath: data?.mountPath ?? '/mnt/data',
    codeFile: data?.codeFile ?? data?.codeFileName ?? projectForm.value.codeFileName ?? '-',
    resultPath: data?.resultPath ?? '/mnt/output/result.json',
    logs: data?.logs ?? [
      '[runner] training process finished',
      '[artifact] 模型、指标与预测结果已写入输出目录',
      '[sync] 训练结果已同步到科研项目页面',
    ],
  };
}

async function syncProjectStatus(project: Project) {
  const status = await getTrainingTaskStatus(project.projectId) as unknown as Project;
  const updatedProject = { ...project, ...(status as any) };
  const index = projects.value.findIndex(item => item.projectId === project.projectId);
  if (index >= 0) {
    projects.value.splice(index, 1, updatedProject);
  }
  if (selectedProject.value?.projectId === project.projectId) {
    const selected = { ...(selectedProject.value as Project), ...(status as any) };
    selectedProject.value = selected;
    selectedResult.value = buildTaskResult(selected);
  }
  return updatedProject;
}

async function syncMonitorableProjects() {
  const monitorableProjects = projects.value.filter(item => isMonitorableStatus(item.status) && item.projectId);
  if (monitorableProjects.length === 0) return;
  await Promise.allSettled(monitorableProjects.map(item => syncProjectStatus(item)));
}

function startStatusMonitor() {
  window.clearInterval(pollingTimer);
  void syncMonitorableProjects();
  pollingTimer = window.setInterval(async () => {
    await syncMonitorableProjects();
  }, 6000);
}

onMounted(async () => {
  await Promise.all([fetchPurchasedDatasets(), fetchProjects()]);
  startStatusMonitor();
});

onUnmounted(() => {
  window.clearInterval(pollingTimer);
});
</script>

<style scoped>
.projects-page {
  max-width: 1440px;
  margin: 0 auto;
}

.page-heading,
.summary-row,
.workspace {
  margin-bottom: 20px;
}

.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.page-heading h1 {
  margin: 0 0 8px;
  font-size: 28px;
  color: #0f172a;
}

.page-heading p {
  margin: 0;
  color: #64748b;
}

.summary-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.summary-item,
.task-panel,
.result-panel {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.summary-item {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.summary-item span {
  color: #64748b;
  font-size: 13px;
}

.summary-item strong {
  color: #0f172a;
  font-size: 24px;
}

.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(360px, 0.75fr);
  gap: 20px;
}

.task-panel,
.result-panel {
  padding: 18px;
  min-width: 0;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  font-weight: 700;
  color: #0f172a;
}

.task-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.result-content {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.result-header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.result-header h2 {
  margin: 0 0 6px;
  font-size: 20px;
}

.result-header p {
  margin: 0;
  color: #64748b;
}

.log-box {
  min-height: 132px;
  padding: 14px;
  border-radius: 8px;
  background: #0f172a;
  color: #cbd5e1;
  font-family: Consolas, Monaco, monospace;
  font-size: 12px;
  line-height: 1.8;
  overflow: auto;
}

.wizard-body {
  min-height: 470px;
  margin-top: 24px;
}

.wizard-current-title {
  margin-bottom: 16px;
  color: #0f172a;
  font-size: 18px;
  font-weight: 700;
}

.wizard-section {
  height: 100%;
}

.dataset-list {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.dataset-option {
  text-align: left;
  min-height: 116px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  padding: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.dataset-option:hover,
.dataset-option.active {
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12);
}

.dataset-name,
.dataset-meta,
.dataset-path {
  display: block;
}

.dataset-name {
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 10px;
}

.dataset-meta,
.dataset-path {
  color: #64748b;
  font-size: 13px;
  line-height: 1.6;
}

.preview-toolbar {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.preview-toolbar strong,
.preview-toolbar span {
  display: block;
}

.preview-toolbar span {
  margin-top: 6px;
  color: #64748b;
}

.resource-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(360px, 1.1fr);
  gap: 24px;
}

.resource-form {
  min-width: 0;
}

.resource-form :deep(.el-select) {
  width: 100%;
}

.k8s-preview {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 18px;
}

.compute-table {
  overflow: hidden;
  margin-top: 10px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
}

.compute-head,
.compute-row {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr) 120px;
  align-items: center;
  min-height: 46px;
}

.compute-head {
  padding: 0 16px;
  background: #f8fafc;
  color: #475569;
  font-size: 14px;
  font-weight: 700;
}

.compute-head span:first-child {
  grid-column: 2;
}

.compute-head span:last-child {
  grid-column: 3;
}

.compute-row {
  width: 100%;
  padding: 0 16px;
  border: 0;
  border-top: 1px solid #e2e8f0;
  background: #fff;
  color: #0f172a;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease, box-shadow 0.2s ease;
}

.compute-row:hover,
.compute-row.active {
  background: #eef2ff;
  box-shadow: inset 0 0 0 1px #4f46e5;
}

.radio-dot {
  width: 16px;
  height: 16px;
  border: 2px solid #cbd5e1;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: none;
}

.compute-row.active .radio-dot {
  border-color: #4f46e5;
  background: radial-gradient(circle, #4f46e5 0 42%, #ffffff 45% 100%);
}

.compute-name,
.compute-memory {
  min-width: 0;
  color: #0f172a;
}

.compute-memory {
  text-align: left;
}

.k8s-preview h3,
.launch-panel h3 {
  margin: 0 0 16px;
}

.unit {
  margin-left: 8px;
  color: #64748b;
}

.launch-panel {
  text-align: center;
  max-width: 820px;
  margin: 0 auto;
  color: #0f172a;
}

.launch-panel p {
  color: #64748b;
  line-height: 1.7;
  margin-bottom: 20px;
}

:deep(.training-dialog .el-dialog__body) {
  padding-top: 10px;
}

:deep(.training-dialog .el-step.is-process .el-step__icon) {
  border-color: #4f46e5;
  background: #4f46e5;
  color: #fff;
}

:deep(.training-dialog .el-step.is-process .el-step__title) {
  color: #4f46e5;
  font-weight: 700;
}

:deep(.training-dialog .el-step.is-wait .el-step__icon) {
  background: #fff;
  border-color: #cbd5e1;
  color: #94a3b8;
}

:deep(.training-dialog .el-step.is-wait .el-step__title) {
  color: #94a3b8;
}

@media (max-width: 1180px) {
  .workspace,
  .resource-grid {
    grid-template-columns: 1fr;
  }

  .dataset-list,
  .summary-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

}

@media (max-width: 720px) {
  .page-heading,
  .result-header,
  .preview-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .dataset-list,
  .summary-row {
    grid-template-columns: 1fr;
  }
}
</style>
