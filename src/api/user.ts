import request from '../utils/request';

export function login(params: any) {
  return request({
    url: '/api/sys/user/login',
    method: 'post',
    params, // Uses @RequestParam in back-end
  });
}

export function register(data: any) {
  return request({
    url: '/api/sys/user/register',
    method: 'post',
    data,
  });
}

export function getUserInfo() {
  return request({
    url: '/api/sys/user/info',
    method: 'get',
  });
}

export function logout() {
  return request({
    url: '/api/sys/user/logout',
    method: 'post',
  });
}

export function getUserList() {
  return request({
    url: '/api/sys/user/list',
    method: 'get',
  });
}

export function addUser(data: any) {
  return request({
    url: '/api/sys/user/add',
    method: 'post',
    data,
  });
}

export function updateUser(data: any) {
  return request({
    url: '/api/sys/user/update',
    method: 'put',
    data,
  });
}

export function deleteUser(id: number) {
  return request({
    url: `/api/sys/user/delete/${id}`,
    method: 'delete',
  });
}

export function updateProfile(data: { newUserName?: string; newPassword?: string }) {
  return request({
    url: '/api/sys/user/profile',
    method: 'post',
    data,
  });
}

export function getActiveUserCount() {
  return request({
    url: '/api/sys/user/active/count',
    method: 'get',
  });
}

