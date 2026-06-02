<template>
  <div class="system-container">
    <div class="system-header">
      <div class="header-content">
        <h1>系统管理</h1>
        <p>配置系统核心参数，管理用户账号权限及角色分配。仅系统管理员可见。</p>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="system-tabs" type="border-card">
      <!-- User Management Tab -->
      <el-tab-pane name="users">
        <template #label>
          <div class="tab-label">
            <el-icon><User /></el-icon>
            <span>账号管理</span>
          </div>
        </template>
        
        <div class="tab-actions">
          <el-input
            v-model="userSearch"
            placeholder="搜索用户名/邮箱..."
            class="search-box"
            :prefix-icon="Search"
            clearable
          />
          <el-button type="primary" :icon="Plus">新增用户</el-button>
        </div>

        <el-table :data="filteredUsers" v-loading="userLoading" style="width: 100%">
          <el-table-column prop="userId" label="ID" width="80" />
          <el-table-column prop="userName" label="用户名">
            <template #default="scope">
              <div class="user-cell">
                <el-avatar :size="24" src="https://api.dicebear.com/7.x/mp/svg?seed=Lucky" />
                <span>{{ scope.row.userName }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="email" label="邮箱" />
          <el-table-column prop="phone" label="手机号" width="150" />
          <el-table-column label="角色" width="200">
            <template #default="scope">
              <el-tag 
                v-for="role in scope.row.roles || ['USER']" 
                :key="role"
                size="small" 
                class="mr-4"
              >
                {{ role }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default>
              <el-tag type="success" size="small">正常</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="scope">
              <el-button link type="primary">编辑</el-button>
              <el-button link type="warning">重置密码</el-button>
              <el-button link type="danger" @click="handleDeleteUser(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- Role Management Tab -->
      <el-tab-pane name="roles">
        <template #label>
          <div class="tab-label">
            <el-icon><Lock /></el-icon>
            <span>角色权限</span>
          </div>
        </template>
        
        <div class="tab-actions">
          <el-button type="primary" :icon="Plus">新增角色</el-button>
        </div>

        <el-table :data="roles" v-loading="roleLoading" style="width: 100%">
          <el-table-column prop="roleId" label="ID" width="80" />
          <el-table-column prop="roleName" label="角色名称" width="150" />
          <el-table-column prop="roleCode" label="角色编码" width="150">
            <template #default="scope">
              <code>{{ scope.row.roleCode || 'N/A' }}</code>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" />
          <el-table-column label="操作" width="150" fixed="right">
            <template #default>
              <el-button link type="primary">授权</el-button>
              <el-button link type="danger">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- System Logs Tab -->
      <el-tab-pane name="logs">
        <template #label>
          <div class="tab-label">
            <el-icon><Document /></el-icon>
            <span>系统日志</span>
          </div>
        </template>
        <el-empty description="系统操作审计日志模块正在迁移中..." />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { User, Lock, Document, Plus, Search } from '@element-plus/icons-vue';
import { getUserList, deleteUser } from '../../api/user';
import axios from 'axios'; // For roles since I haven't wrapped it yet
import { ElMessage, ElMessageBox } from 'element-plus';

const activeTab = ref('users');
const userLoading = ref(false);
const roleLoading = ref(false);

const userList = ref<any[]>([]);
const roles = ref<any[]>([]);
const userSearch = ref('');

const fetchUsers = async () => {
  userLoading.value = true;
  try {
    const data = await getUserList();
    userList.value = (data as any) || [];
  } catch (error) {
    console.error(error);
  } finally {
    userLoading.value = false;
  }
};

const fetchRoles = async () => {
  roleLoading.value = true;
  try {
    const response = await axios.get('/api/sys/role/list');
    roles.value = response.data.data || [];
  } catch (error) {
    console.error(error);
  } finally {
    roleLoading.value = false;
  }
};

const filteredUsers = computed(() => {
  return userList.value.filter(u => 
    u.userName?.toLowerCase().includes(userSearch.value.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.value.toLowerCase())
  );
});

const handleDeleteUser = (row: any) => {
  ElMessageBox.confirm(`确定要注销用户 "${row.userName}" 吗？`, '安全警告', {
    type: 'error',
    confirmButtonText: '立即删除',
    confirmButtonClass: 'el-button--danger',
  }).then(async () => {
    try {
      await deleteUser(row.userId);
      ElMessage.success('用户已注销');
      fetchUsers();
    } catch (error) {
      console.error(error);
    }
  });
};

onMounted(() => {
  fetchUsers();
  fetchRoles();
});
</script>

<style scoped>
.system-container {
  max-width: 1400px;
  margin: 0 auto;
}

.system-header {
  margin-bottom: 24px;
}

.header-content h1 {
  font-size: 28px;
  color: #0f172a;
  margin: 0 0 8px;
}

.header-content p {
  color: #64748b;
}

.system-tabs {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--card-shadow);
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 4px;
}

.tab-actions {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
  padding: 4px;
}

.search-box {
  width: 300px;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mr-4 {
  margin-right: 4px;
}

code {
  background: #f1f5f9;
  padding: 2px 6px;
  border-radius: 4px;
  color: #4f46e5;
  font-family: 'Monaco', monospace;
  font-size: 12px;
}

:deep(.el-tabs--border-card) {
  border: none;
}

:deep(.el-tabs__header) {
  background-color: #f8fafc !important;
  border-bottom: 1px solid #e2e8f0 !important;
}

:deep(.el-tabs__item.is-active) {
  background-color: #fff !important;
  border-right-color: #e2e8f0 !important;
  border-left-color: #e2e8f0 !important;
}
</style>
