import request from '../utils/request';

export function purchaseAsset(assetId: number) {
  return request({
    url: `/api/data/order/purchase/${assetId}`,
    method: 'post',
  });
}

export function getMyOrders() {
  return request({
    url: '/api/data/order/my',
    method: 'get',
  });
}

export function getAllOrders() {
  return request({
    url: '/api/data/order/list',
    method: 'get',
  });
}

export function deployContract() {
  return request({
    url: '/api/data/order/deploy',
    method: 'post',
  });
}
