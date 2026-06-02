import { defineStore } from 'pinia';
import { login as loginApi, getUserInfo as getUserInfoApi, logout as logoutApi } from '../api/user';

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: null as any,
    roles: [] as string[],
    permissions: [] as string[],
  }),
  actions: {
    async login(loginForm: any) {
      await loginApi(loginForm);
      // Token is handled by interceptor and stored in localStorage
      this.token = localStorage.getItem('token') || '';
      await this.getUserInfo();
    },
    async getUserInfo() {
      const data = await getUserInfoApi() as any;
      this.userInfo = data;
      // Normalize roles to uppercase to match frontend checks like .includes('ADMIN')
      this.roles = (data.roles || []).map((role: string) => role.toUpperCase());
      this.permissions = data.permissions || [];
      return data;
    },
    async logout() {
      await logoutApi();
      this.token = '';
      this.userInfo = null;
      this.roles = [];
      this.permissions = [];
      localStorage.removeItem('token');
    },
  },
});
