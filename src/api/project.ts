import request from '../utils/request';

export function createProject(params: any) {
  return request({
    url: '/api/research/project/create',
    method: 'post',
    params,
  });
}

export function getMyProjects() {
  return request({
    url: '/api/research/project/my-list',
    method: 'get',
  });
}

export function getAllProjects() {
  return request({
    url: '/api/research/project/list',
    method: 'get',
  });
}

export function getProjectDetail(id: number) {
  return request({
    url: `/api/research/project/${id}`,
    method: 'get',
  });
}

export function deleteProject(id: number) {
  return request({
    url: `/api/research/project/${id}`,
    method: 'delete',
  });
}
