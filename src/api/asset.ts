import request from '../utils/request';

export function getAssetList() {
  return request({
    url: '/api/data/asset/list',
    method: 'get',
  });
}

export function getMyAssets() {
  return request({
    url: '/api/data/asset/my',
    method: 'get',
  });
}

export function getAssetDetail(id: number | string) {
  return request({
    url: `/api/data/asset/${id}`,
    method: 'get',
  });
}

export function uploadAsset(formData: FormData) {
  return request({
    url: '/api/data/asset/upload',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

export function deleteAsset(id: number) {
  return request({
    url: `/api/data/asset/delete/${id}`,
    method: 'delete',
  });
}
