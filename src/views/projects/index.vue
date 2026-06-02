<template>
  <div class="projects-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>科研项目管理</span>
          <el-button type="primary" @click="createDialogVisible = true">创建项目</el-button>
        </div>
      </template>
      <el-table :data="projects" style="width: 100%">
        <el-table-column prop="projectId" label="ID" width="80" />
        <el-table-column prop="projectName" label="项目名称" />
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'info'">
              {{ scope.row.status === 1 ? '进行中' : '已归档' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" />
      </el-table>
    </el-card>

    <el-dialog v-model="createDialogVisible" title="创建科研项目" width="400px">
      <el-form :model="projectForm" label-width="80px">
        <el-form-item label="项目名称">
          <el-input v-model="projectForm.projectName" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCreate">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getMyProjects, createProject } from '../../api/project';
import { ElMessage } from 'element-plus';

const projects = ref([]);
const createDialogVisible = ref(false);
const projectForm = ref({ projectName: '' });

const fetchProjects = async () => {
  try {
    const data = await getMyProjects();
    projects.value = data as any;
  } catch (error) {
    console.error(error);
  }
};

const handleCreate = async () => {
  try {
    await createProject(projectForm.value);
    ElMessage.success('项目创建成功');
    createDialogVisible.value = false;
    fetchProjects();
  } catch (error) {
    console.error(error);
  }
};

onMounted(() => {
  fetchProjects();
});
</script>

<style scoped>
.projects-container {
  padding: 20px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
