<template>
  <div class="profile-container">
    <!-- Header -->
    <div class="profile-header">
      <el-button @click="router.back()" :icon="ArrowLeft" circle class="back-btn" />
      <div class="header-text">
        <h1>个人中心</h1>
        <p>管理您的个人账号信息与系统权限</p>
      </div>
    </div>

    <el-row :gutter="30">
      <!-- Left: Identity Card -->
      <el-col :span="8">
        <div class="identity-card">
          <div class="card-bg-decoration"></div>
          <div class="user-main">
            <div class="avatar-container">
              <el-avatar :size="110" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" />
              <div class="online-status"></div>
            </div>
            <h2 class="user-name">{{ userStore.userInfo?.userName || '加载中...' }}</h2>
            <div class="user-id">UID: {{ userStore.userInfo?.userId || '-' }}</div>
            <div class="user-roles">
              <el-tag v-for="role in userStore.roles" :key="role" size="small" round effect="dark">
                {{ role }}
              </el-tag>
            </div>
          </div>
        </div>
      </el-col>

      <!-- Right: Detailed Info Area -->
      <el-col :span="16">
        <div class="details-section">
          <!-- Basic Info Grid -->
          <div class="info-group">
            <div class="section-header">
              <div class="title-with-bar">基本资料</div>
            </div>
            <div class="info-grid">
              <div class="info-tile">
                <div class="tile-icon username"><el-icon><User /></el-icon></div>
                <div class="tile-content">
                  <span class="label">用户名</span>
                  <span class="value">{{ userStore.userInfo?.userName }}</span>
                </div>
              </div>
              <div class="info-tile">
                <div class="tile-icon phone"><el-icon><Iphone /></el-icon></div>
                <div class="tile-content">
                  <span class="label">手机号码</span>
                  <span class="value">{{ userStore.userInfo?.phone || '未绑定' }}</span>
                </div>
              </div>
              <div class="info-tile">
                <div class="tile-icon dept"><el-icon><OfficeBuilding /></el-icon></div>
                <div class="tile-content">
                  <span class="label">所属部门</span>
                  <span class="value">{{ userStore.userInfo?.deptId || '技术中心' }}</span>
                </div>
              </div>
              <div class="info-tile">
                <div class="tile-icon time"><el-icon><Timer /></el-icon></div>
                <div class="tile-content">
                  <span class="label">注册时间</span>
                  <span class="value">{{ formatDate(userStore.userInfo?.createTime) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Permissions Section -->
          <div class="info-group">
            <div class="section-header">
              <div class="title-with-bar">权限范围</div>
            </div>
            <div class="permission-wrapper">
              <div v-if="userStore.permissions?.length" class="tag-cloud">
                <el-tag v-for="perm in userStore.permissions" :key="perm" size="default" class="fancy-tag">
                  <el-icon><Key /></el-icon> {{ perm }}
                </el-tag>
              </div>
              <el-empty v-else :image-size="60" description="暂无特定权限分配" />
            </div>
          </div>

          <!-- Security Section -->
          <div class="info-group">
            <div class="section-header">
              <div class="title-with-bar">安全中心</div>
            </div>
            <div class="security-list">
              <div class="security-item-pro">
                <div class="item-left">
                  <div class="icon-circle pass"><el-icon><Lock /></el-icon></div>
                  <div class="text">
                    <div class="main">登录密码</div>
                    <div class="sub">互联网账号存在被盗风险，建议定期更换密码。</div>
                  </div>
                </div>
                <el-button type="primary" plain round @click="openPasswordDialog">立即修改</el-button>
              </div>
              <div class="security-item-pro">
                <div class="item-left">
                  <div class="icon-circle mail"><el-icon><Message /></el-icon></div>
                  <div class="text">
                    <div class="main">电子邮箱</div>
                    <div class="sub">已绑定：{{ userStore.userInfo?.email || '未绑定' }}。</div>
                  </div>
                </div>
                <el-button type="info" plain round disabled>更换邮箱</el-button>
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- Update Dialog -->
    <el-dialog v-model="dialogVisible" title="修改账号密码" width="420px" align-center class="premium-dialog">
      <el-form :model="updateForm" label-position="top">
        <el-form-item label="新用户名">
          <el-input v-model="updateForm.newUserName" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="updateForm.newPassword" type="password" show-password placeholder="请输入新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false" round>取消</el-button>
          <el-button type="primary" :loading="updating" @click="handleUpdateProfile" round class="confirm-btn">确认修改</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../../store/user';
import { updateProfile } from '../../api/user';
import { 
  User, 
  Message, 
  Timer, 
  ArrowLeft, 
  OfficeBuilding, 
  Iphone, 
  Key, 
  Lock
} from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import dayjs from 'dayjs';

const router = useRouter();
const userStore = useUserStore();

const dialogVisible = ref(false);
const updating = ref(false);
const updateForm = ref({
  newUserName: '',
  newPassword: ''
});

const openPasswordDialog = () => {
  updateForm.value = {
    newUserName: userStore.userInfo?.userName || '',
    newPassword: ''
  };
  dialogVisible.value = true;
};

const handleUpdateProfile = async () => {
  if (!updateForm.value.newPassword && updateForm.value.newUserName === userStore.userInfo?.userName) {
    ElMessage.warning('请进行修改后再提交');
    return;
  }
  
  updating.value = true;
  try {
    await updateProfile({
      newUserName: updateForm.value.newUserName,
      newPassword: updateForm.value.newPassword || undefined
    });
    ElMessage.success('资料修改成功');
    dialogVisible.value = false;
    await userStore.getUserInfo();
  } catch (error) {
    console.error(error);
  } finally {
    updating.value = false;
  }
};

const formatDate = (date: string) => {
  if (!date) return '-';
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
};

onMounted(() => {
  userStore.getUserInfo();
});
</script>

<style scoped>
.profile-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 20px 0;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 40px;
}

.back-btn {
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  transition: all 0.3s;
}

.back-btn:hover {
  transform: translateX(-3px);
  color: var(--primary-color);
}

.header-text h1 {
  font-size: 30px;
  color: #0f172a;
  margin: 0 0 4px;
  font-weight: 800;
}

.header-text p {
  color: #64748b;
  margin: 0;
}

/* Identity Card Styles */
.identity-card {
  background: #fff;
  border-radius: 24px;
  overflow: hidden;
  position: relative;
  box-shadow: 0 10px 30px rgba(0,0,0,0.04);
  padding: 40px 30px;
  text-align: center;
}

.card-bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 140px;
  background: linear-gradient(135deg, #4f46e5 0%, #818cf8 100%);
  z-index: 0;
}

.user-main {
  position: relative;
  z-index: 1;
}

.avatar-container {
  position: relative;
  display: inline-block;
  margin-bottom: 20px;
  padding: 5px;
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.online-status {
  position: absolute;
  bottom: 8px;
  right: 8px;
  width: 18px;
  height: 18px;
  background: #10b981;
  border: 3px solid #fff;
  border-radius: 50%;
}

.user-name {
  font-size: 24px;
  font-weight: 800;
  color: #1e293b;
  margin: 0 0 6px;
}

.user-id {
  font-size: 13px;
  color: #94a3b8;
  margin-bottom: 16px;
  font-family: 'Monaco', monospace;
}

.user-roles {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 30px;
}

/* Details Section Styles */
.details-section {
  display: flex;
  flex-direction: column;
  gap: 35px;
}

.title-with-bar {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
  position: relative;
  padding-left: 14px;
}

.title-with-bar::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 18px;
  background: #4f46e5;
  border-radius: 2px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

/* Info Grid Tiles */
.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.info-tile {
  background: #fff;
  padding: 20px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  border: 1px solid #f1f5f9;
  transition: all 0.3s;
}

.info-tile:hover {
  border-color: #e2e8f0;
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(0,0,0,0.03);
}

.tile-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.tile-icon.username { background: #eff6ff; color: #3b82f6; }
.tile-icon.phone { background: #fdf2f8; color: #ec4899; }
.tile-icon.dept { background: #f0fdf4; color: #22c55e; }
.tile-icon.time { background: #fff7ed; color: #f97316; }

.tile-content .label {
  display: block;
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 4px;
}

.tile-content .value {
  font-size: 15px;
  font-weight: 700;
  color: #334155;
}

/* Permissions & Security */
.permission-wrapper {
  background: #fff;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid #f1f5f9;
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.fancy-tag {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  color: #475569;
  padding: 0 15px;
  height: 36px;
  border-radius: 10px;
  font-weight: 500;
}

.security-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.security-item-pro {
  background: #fff;
  padding: 20px 24px;
  border-radius: 16px;
  border: 1px solid #f1f5f9;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.icon-circle {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.icon-circle.pass { background: #fff7ed; color: #f97316; }
.icon-circle.mail { background: #f0fdf4; color: #22c55e; }

.item-left .text .main {
  font-size: 16px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 4px;
}

.item-left .text .sub {
  font-size: 13px;
  color: #94a3b8;
}

/* Premium Dialog Styling */
:deep(.premium-dialog) {
  border-radius: 20px;
}

:deep(.premium-dialog .el-dialog__header) {
  margin-right: 0;
  padding: 25px 25px 15px;
  border-bottom: 1px solid #f1f5f9;
}

:deep(.premium-dialog .el-dialog__title) {
  font-weight: 800;
  font-size: 20px;
}

:deep(.premium-dialog .el-dialog__body) {
  padding: 25px;
}

.dialog-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.confirm-btn {
  padding-left: 30px;
  padding-right: 30px;
}
</style>
