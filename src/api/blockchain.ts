import request from '../utils/request';

/**
 * 获取区块链基础概览信息
 */
export function getBlockchainOverview() {
  return request({
    url: '/api/blockchain/overview',
    method: 'get',
  });
}

/**
 * 根据块高获取区块详情
 * @param number 块高
 */
export function getBlockByNumber(number: number) {
  return request({
    url: `/api/blockchain/block/number/${number}`,
    method: 'get',
  });
}

/**
 * 根据交易哈希获取交易详情
 * @param txHash 交易哈希
 */
export function getTransactionByHash(txHash: string) {
  return request({
    url: `/api/blockchain/transaction/${txHash}`,
    method: 'get',
  });
}

/**
 * 获取节点系统信息
 */
export function getBlockchainSystemInfo() {
  return request({
    url: '/api/blockchain/system-info',
    method: 'get',
  });
}
