<template>
  <div class="users-container">
    <el-card shadow="never" header="用户管理 (管理员)">
      <el-table :data="userList" style="width: 100%">
        <el-table-column prop="userId" label="ID" width="80" />
        <el-table-column prop="userName" label="用户名" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="phone" label="手机号" />
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getUserList, deleteUser } from '../../api/user';
import { ElMessage, ElMessageBox } from 'element-plus';

const userList = ref([]);

const fetchUsers = async () => {
  try {
    const data = await getUserList();
    userList.value = data as any;
  } catch (error) {
    console.error(error);
  }
};

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确定要删除该用户吗？', '提示', { type: 'warning' }).then(async () => {
    try {
      await deleteUser(row.userId);
      ElMessage.success('删除成功');
      fetchUsers();
    } catch (error) {
      console.error(error);
    }
  });
};

onMounted(() => {
  fetchUsers();
});
</script>

<style scoped>
.users-container {
  padding: 20px;
}
</style>
