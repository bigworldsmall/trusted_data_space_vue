import request from '../utils/request';

export function createProject(params: any) {
  return request({
    url: '/api/research/project/create',
    method: 'post',
    data: params,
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

export function getPurchasedResearchData() {
  return request({
    url: '/api/research/project/purchased-data',
    method: 'get',
  });
}

export function getDatasetPreview(assetId: number | string, limit = 10) {
  return request({
    url: `/api/research/project/dataset/${assetId}/preview`,
    method: 'get',
    params: { limit },
  });
}

export function uploadTrainingCode(formData: FormData) {
  return request({
    url: '/api/research/project/code/upload',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

export function startTrainingTask(data: any) {
  return request({
    url: '/api/research/project/train/start',
    method: 'post',
    data,
  });
}

export function getTrainingTaskStatus(projectId: number | string) {
  return request({
    url: `/api/research/project/${projectId}/train/status`,
    method: 'get',
  });
}

export function getTrainingResult(projectId: number | string) {
  return request({
    url: `/api/research/project/${projectId}/train/result`,
    method: 'get',
  });
}
