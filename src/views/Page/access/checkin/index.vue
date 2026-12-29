<template>
  <div class="flex p-4 checkin-list">
    <div class="mr-3 w-1/5 min-w-[200px]">
      <BasicTree
        title="组织机构"
        :tree-data="treeData"
        :field-names="{ title: 'name', key: 'id', children: 'children' }"
        :default-expand-all="true"
        :selected-keys="selectedKeys"
        search
        ref="BasicTreeRef"
        @select="onTreeSelect"
      />
    </div>

    <div class="flex-1">
      <BasicTable @register="registerTable">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'imageUrls'">
            <TableImg
              v-if="record.imageUrls && record.imageUrls.length"
              :imgList="record.imageUrls"
              :size="64"
              :simpleShow="true"
            />
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <Button type="link" size="small" @click="openDetail(record)">详情</Button>
          </template>
        </template>
      </BasicTable>
    </div>

    <!-- 打卡详情弹窗：放大查看带时间水印的照片；历史记录若有位置/备注则一并展示 -->
    <Modal v-model:open="detailOpen" title="安保打卡详情" :footer="null" width="680px">
      <div v-if="currentDetail" class="text-sm">
        <div class="mb-4 grid grid-cols-2 gap-x-6 gap-y-3">
          <div
            ><span class="text-gray-400">安保人员：</span
            >{{ currentDetail.securityUserName || '-' }}</div
          >
          <div
            ><span class="text-gray-400">所属小区：</span
            >{{ currentDetail.communityName || '-' }}</div
          >
          <div class="col-span-2">
            <span class="text-gray-400">打卡时间：</span>{{ currentDetail.checkinTime || '-' }}
          </div>
          <div v-if="hasLegacyLocation" class="col-span-2">
            <span class="text-gray-400">打卡位置：</span>
            {{ currentDetail.locationName || '-' }}
          </div>
          <div v-if="hasLegacyAddress" class="col-span-2">
            <span class="text-gray-400">详细地址：</span>
            {{ currentDetail.address || '-' }}
          </div>
          <div v-if="currentDetail.remark" class="col-span-2">
            <span class="text-gray-400">备注：</span>
            {{ currentDetail.remark }}
          </div>
        </div>

        <div class="mb-2 font-medium text-gray-700">现场照片（带时间水印，点击可放大查看）</div>
        <div
          v-if="currentDetail.imageUrls && currentDetail.imageUrls.length"
          style="max-height: 480px; overflow-y: auto"
        >
          <Image.PreviewGroup>
            <Image
              v-for="(url, idx) in currentDetail.imageUrls"
              :key="idx"
              :src="url"
              :width="190"
              :height="142"
              style="object-fit: cover; border-radius: 6px; margin: 0 10px 10px 0"
            />
          </Image.PreviewGroup>
        </div>
        <div v-else class="rounded-md bg-gray-50 py-4 text-center text-gray-400">暂无打卡照片</div>
      </div>
    </Modal>
  </div>
</template>

<script lang="ts" setup>
  import { ref, computed, onMounted, unref } from 'vue';
  import { Button, Image, Modal } from 'ant-design-vue';
  import { BasicTable, useTable, TableImg } from '@/components/Table';
  import { BasicTree } from '@/components/Tree';
  import { columns, searchFormSchema } from './data';
  import { checkinPage } from '@/api/Page/access';
  import { orgList } from '@/api/sys/org';
  import { three } from '@/utils/three';

  const treeData = ref<any[]>([]);
  const selectedKeys = ref<string[]>([]);
  const currentOrgId = ref<string | undefined>(undefined);
  const BasicTreeRef = ref<any>(null);

  const detailOpen = ref(false);
  const currentDetail = ref<any>(null);

  const hasLegacyLocation = computed(() => {
    const v = currentDetail.value?.locationName;
    return !!v && v !== '现场打卡';
  });
  const hasLegacyAddress = computed(() => {
    const v = currentDetail.value?.address;
    return !!v && v !== '-';
  });

  const [registerTable, { reload }] = useTable({
    title: '安保打卡记录',
    api: (params) => {
      if (!currentOrgId.value) {
        return Promise.resolve({ records: [], total: 0 });
      }
      const query: any = { ...params, orgId: currentOrgId.value };
      if (Array.isArray(query.checkinRange) && query.checkinRange.length === 2) {
        query.startTime = query.checkinRange[0] + ' 00:00:00';
        query.endTime = query.checkinRange[1] + ' 23:59:59';
      }
      delete query.checkinRange;
      return checkinPage(query);
    },
    columns,
    isTreeTable: false,
    pagination: true,
    striped: true,
    useSearchForm: true,
    formConfig: {
      labelWidth: 80,
      schemas: searchFormSchema,
      autoSubmitOnEnter: true,
    },
    showTableSetting: true,
    bordered: true,
    showIndexColumn: false,
    canResize: false,
  });

  onMounted(() => {
    handleOrgList();
  });

  const handleOrgList = async () => {
    const res = await orgList({});
    const data = three(res);
    treeData.value = data;
    if (data.length > 0) {
      let targetNode = data[0] as any;
      while (targetNode?.children?.length > 0) {
        targetNode = targetNode.children[0];
      }
      selectedKeys.value = [targetNode?.id];
      currentOrgId.value = targetNode?.id;
    }
    await reload();
    unref(BasicTreeRef)?.expandAll(true);
  };

  function onTreeSelect(keys: string[]) {
    selectedKeys.value = keys;
    currentOrgId.value = keys[0];
    reload();
  }

  function openDetail(record: any) {
    currentDetail.value = { ...record };
    detailOpen.value = true;
  }
</script>

<style scoped lang="less">
  .checkin-list {
    :deep .ant-tree {
      padding: 10px;
    }
    .vben-basic-table {
      padding: 0;
    }
  }
</style>
