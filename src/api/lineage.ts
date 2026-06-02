import request from '../utils/request';

export function getLineageList() {
  return request({
    url: '/api/data/lineage/list',
    method: 'get',
  });
}

export function getAssetLineage(assetId: number) {
  return request({
    url: `/api/data/lineage/asset/${assetId}`,
    method: 'get',
  });
}
