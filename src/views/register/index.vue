<template>
  <div class="register-container">
    <el-card class="register-card">
      <template #header>
        <div class="card-header">
          <h2>账号注册</h2>
          <p>加入 Trusted Data Space</p>
        </div>
      </template>
      <el-form :model="registerForm" :rules="rules" ref="registerRef">
        <el-form-item prop="userName">
          <el-input v-model="registerForm.userName" placeholder="用户名" :prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="密码"
            :prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        <el-form-item prop="email">
          <el-input v-model="registerForm.email" placeholder="邮箱" :prefix-icon="Message" />
        </el-form-item>
        <el-form-item prop="phone">
          <el-input v-model="registerForm.phone" placeholder="手机号" :prefix-icon="Iphone" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" class="register-button" @click="handleRegister">
            注册
          </el-button>
        </el-form-item>
        <div class="form-footer">
          <span>已有账号？</span>
          <el-link type="primary" @click="router.push('/login')">立即登录</el-link>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { User, Lock, Message, Iphone } from '@element-plus/icons-vue';
import { register as registerApi } from '../../api/user';
import { ElMessage } from 'element-plus';

const router = useRouter();
const registerRef = ref();
const loading = ref(false);

const registerForm = reactive({
  userName: '',
  password: '',
  email: '',
  phone: '',
});

const rules = {
  userName: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
};

const handleRegister = async () => {
  if (!registerRef.value) return;
  await registerRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true;
      try {
        await registerApi(registerForm);
        ElMessage.success('注册成功，请登录');
        router.push('/login');
      } catch (error) {
        console.error(error);
      } finally {
        loading.value = false;
      }
    }
  });
};
</script>

<style scoped>
.register-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f2f5;
  background-image: url('https://gw.alipayobjects.com/zos/rmsportal/TVirbqOXmEeXQscYIoZp.svg');
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100%;
}

.register-card {
  width: 400px;
}

.card-header {
  text-align: center;
}

.card-header h2 {
  margin: 0;
  font-size: 24px;
  color: #1890ff;
}

.card-header p {
  margin: 10px 0 0;
  color: rgba(0, 0, 0, 0.45);
}

.register-button {
  width: 100%;
}

.form-footer {
  text-align: center;
  font-size: 14px;
}
</style>
