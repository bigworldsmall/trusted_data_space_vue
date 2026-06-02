<template>
  <div class="orders-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>我的订单</span>
        </div>
      </template>
      <el-table :data="orders" style="width: 100%">
        <el-table-column prop="orderId" label="订单ID" width="100" />
        <el-table-column prop="assetName" label="资产名称" />
        <el-table-column prop="price" label="价格" width="120">
          <template #default="scope">
            {{ scope.row.price }} {{ scope.row.priceUnit }}
          </template>
        </el-table-column>
        <el-table-column prop="txHash" label="交易哈希" show-overflow-tooltip />
        <el-table-column prop="createTime" label="时间" width="180" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getMyOrders } from '../../api/order';

const orders = ref([]);

const fetchOrders = async () => {
  try {
    const data = await getMyOrders();
    orders.value = data as any;
  } catch (error) {
    console.error(error);
  }
};

onMounted(() => {
  fetchOrders();
});
</script>

<style scoped>
.orders-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
