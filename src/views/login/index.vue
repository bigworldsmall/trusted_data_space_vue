<template>
  <div class="login-page">
    <!-- Background Animated Grid -->
    <div class="blockchain-bg">
      <div class="grid-overlay"></div>
      <div class="nodes-animation">
        <div v-for="i in 15" :key="i" class="node" :style="getRandomNodeStyle()"></div>
      </div>
    </div>

    <div class="login-left">
      <div class="brand-content">
        <div class="logo-area">
          <div class="logo-hex">
            <el-icon :size="44" color="#fff"><Share /></el-icon>
          </div>
          <div class="blockchain-badge">
            <el-icon :size="14"><Link /></el-icon>
            <span>Powered by Blockchain</span>
          </div>
        </div>
        
        <h1>可信数据空间</h1>
        <p class="brand-desc">基于分布式账本技术构建的要素流转枢纽。每一条记录、每一次交易、每一份资产都经过共识算法确认，确保全流程真实可信。</p>
        
        <div class="feature-grid">
          <div class="feature-box">
            <div class="f-icon"><Lock /></div>
            <div class="f-text">
              <h4>端到端加密</h4>
              <span>零知识证明技术保障隐私</span>
            </div>
          </div>
          <div class="feature-box">
            <div class="f-icon"><CircleCheck /></div>
            <div class="f-text">
              <h4>存证溯源</h4>
              <span>交易全生命周期区块链存证</span>
            </div>
          </div>
          <div class="feature-box">
            <div class="f-icon"><Cpu /></div>
            <div class="f-text">
              <h4>智能合约</h4>
              <span>资产自动交付，去中心化结算</span>
            </div>
          </div>
          <div class="feature-box">
            <div class="f-icon"><Connection /></div>
            <div class="f-text">
              <h4>多链协同</h4>
              <span>跨链协议支持，实现万物互联</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="login-right">
      <div class="login-form-wrapper">
        <div class="form-header">
          <div class="auth-icon">
            <el-icon :size="24"><Key /></el-icon>
          </div>
          <h2>安全身份认证</h2>
          <p>请使用您的可信身份凭证登录系统</p>
        </div>
        
        <el-form :model="loginForm" :rules="rules" ref="loginRef" size="large">
          <el-form-item prop="username">
            <label class="input-label">账户名 / 公钥地址</label>
            <el-input 
              v-model="loginForm.username" 
              placeholder="请输入用户名" 
              :prefix-icon="User"
            />
          </el-form-item>
          <el-form-item prop="password">
            <label class="input-label">认证密钥</label>
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              :prefix-icon="Lock"
              show-password
            />
          </el-form-item>
          
          <div class="form-options">
            <el-checkbox v-model="rememberMe">保持会话</el-checkbox>
            <el-link type="primary" :underline="false">找回密钥?</el-link>
          </div>

          <el-button 
            type="primary" 
            :loading="loading" 
            class="submit-button" 
            @click="handleLogin"
          >
            开启可信空间
          </el-button>

          <div class="register-link">
            <span>尚无身份凭证？</span>
            <el-link type="primary" @click="router.push('/register')">申请入驻空间</el-link>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { 
  User, Lock, Share, Link, CircleCheck, 
  Cpu, Connection, Key 
} from '@element-plus/icons-vue';
import { useUserStore } from '../../store/user';
import { ElMessage } from 'element-plus';

const router = useRouter();
const userStore = useUserStore();
const loginRef = ref();
const loading = ref(false);
const rememberMe = ref(false);

const loginForm = reactive({
  username: '',
  password: '',
});

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

const getRandomNodeStyle = () => {
  const top = Math.random() * 100 + '%';
  const left = Math.random() * 100 + '%';
  const delay = Math.random() * 5 + 's';
  const duration = (Math.random() * 10 + 10) + 's';
  return { top, left, animationDelay: delay, animationDuration: duration };
};

const handleLogin = async () => {
  if (!loginRef.value) return;
  await loginRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true;
      try {
        await userStore.login(loginForm);
        ElMessage.success('身份验证通过，正在进入空间...');
        router.push('/');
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
.login-page {
  height: 100vh;
  display: flex;
  overflow: hidden;
  position: relative;
  background-color: #0f172a;
}

/* Blockchain Background Animation */
.blockchain-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  overflow: hidden;
}

.grid-overlay {
  position: absolute;
  width: 100%;
  height: 100%;
  background-image: 
    linear-gradient(rgba(79, 70, 229, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(79, 70, 229, 0.05) 1px, transparent 1px);
  background-size: 50px 50px;
}

.node {
  position: absolute;
  width: 4px;
  height: 4px;
  background: #4f46e5;
  border-radius: 50%;
  box-shadow: 0 0 10px #4f46e5, 0 0 20px #4f46e5;
  animation: float linear infinite;
  opacity: 0.3;
}

@keyframes float {
  0% { transform: translateY(0) scale(1); opacity: 0; }
  20% { opacity: 0.5; }
  80% { opacity: 0.5; }
  100% { transform: translateY(-100vh) scale(1.5); opacity: 0; }
}

.login-left {
  flex: 1;
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px;
  color: #fff;
}

.brand-content {
  max-width: 600px;
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 40px;
}

.logo-hex {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 30px -10px rgba(79, 70, 229, 0.6);
}

.blockchain-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(79, 70, 229, 0.15);
  border: 1px solid rgba(79, 70, 229, 0.3);
  padding: 6px 14px;
  border-radius: 100px;
  font-size: 12px;
  font-weight: 600;
  color: #818cf8;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.brand-content h1 {
  font-size: 48px;
  font-weight: 800;
  margin: 0 0 20px;
  background: linear-gradient(to right, #fff, #94a3b8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.brand-desc {
  font-size: 18px;
  line-height: 1.7;
  color: #94a3b8;
  margin-bottom: 48px;
}

.feature-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
}

.feature-box {
  display: flex;
  gap: 16px;
}

.f-icon {
  width: 48px;
  height: 48px;
  background: rgba(255,255,255,0.05);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #818cf8;
  font-size: 20px;
  flex-shrink: 0;
}

.f-text h4 {
  margin: 0 0 4px;
  font-size: 16px;
  color: #f1f5f9;
}

.f-text span {
  font-size: 13px;
  color: #64748b;
}

.login-right {
  width: 550px;
  background: #fff;
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  border-top-left-radius: 40px;
  border-bottom-left-radius: 40px;
  box-shadow: -20px 0 60px -15px rgba(0,0,0,0.3);
}

.login-form-wrapper {
  width: 100%;
  max-width: 380px;
}

.form-header {
  margin-bottom: 48px;
  text-align: center;
}

.auth-icon {
  width: 56px;
  height: 56px;
  background: #f1f5f9;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  color: #4f46e5;
}

.form-header h2 {
  font-size: 28px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 8px;
}

.form-header p {
  color: #64748b;
}

.input-label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: #475569;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.submit-button {
  width: 100%;
  height: 54px;
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 32px;
  border-radius: 12px !important;
  box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.3);
}

.register-link {
  text-align: center;
  font-size: 14px;
  color: #64748b;
}

:deep(.el-input__wrapper) {
  background-color: #f8fafc;
  box-shadow: none !important;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 16px;
  transition: all 0.2s;
}

:deep(.el-input__wrapper.is-focus) {
  border-color: #4f46e5;
  background-color: #fff;
}
</style>
