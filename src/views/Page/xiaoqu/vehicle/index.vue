<template>
  <div class="flex p-4 vehicle-list">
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
        <template #toolbar>
          <a-button type="primary" @click="openQrModal"> 下载登记二维码 </a-button>
        </template>
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <TableAction
              :actions="[
                {
                  icon: 'ant-design:logout-outlined',
                  label: '标记离场',
                  ifShow: record.status === 1,
                  onClick: handleLeave.bind(null, record),
                },
              ]"
            />
          </template>
        </template>
      </BasicTable>
    </div>

    <!-- 登记二维码下载（放在根节点内部：多根节点会导致 Transition 无法转场、页面白屏） -->
    <Modal v-model:open="qrVisible" title="小区车辆登记二维码" :footer="null" width="420px">
      <div class="flex flex-col items-center py-2">
        <Select
          v-model:value="qrCommunityId"
          :options="communityOptions"
          placeholder="选择小区"
          style="width: 300px"
          show-search
          :filter-option="filterCommunity"
        />
        <Button type="primary" class="mt-3" :loading="qrLoading" :disabled="!qrCommunityId" @click="downloadQr">
          生成并下载 PNG
        </Button>
        <div class="mt-2 text-xs text-gray-400">
          打印后贴在岗亭，临时车扫码进入登记页（小程序发布正式版后扫码生效）
        </div>
      </div>
    </Modal>
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted, unref } from 'vue';
  import { Modal, Select, Button } from 'ant-design-vue';
  import { BasicTree } from '@/components/Tree';
  import { BasicTable, useTable, TableAction } from '@/components/Table';
  import { columns, searchFormSchema } from './data';
  import { vehiclePage, vehicleLeave, vehicleQrcode, enabledCommunities } from '@/api/Page/xiaoqu';
  import { useMessage } from '@/hooks/web/useMessage';
  import { orgList } from '@/api/sys/org';
  import { three } from '@/utils/three';

  const { createMessage } = useMessage();

  // 登记二维码
  const qrVisible = ref(false);
  const qrCommunityId = ref<string | undefined>(undefined);
  const qrLoading = ref(false);
  const communityOptions = ref<Array<{ label: string; value: string }>>([]);

  function filterCommunity(input: string, option: any) {
    return String(option?.label || '').includes(input);
  }

  async function openQrModal() {
    qrVisible.value = true;
    if (!communityOptions.value.length) {
      try {
        const list = (await enabledCommunities()) || [];
        communityOptions.value = list.map((c: any) => ({ label: c.name, value: String(c.id) }));
      } catch (e) {
        console.warn('加载小区下拉失败', e);
      }
    }
  }

  async function downloadQr() {
    qrLoading.value = true;
    try {
      const dataUrl = await vehicleQrcode(qrCommunityId.value);
      const name =
        communityOptions.value.find((c) => c.value === qrCommunityId.value)?.label || '小区';
      // 微信可能返回 JPEG 或 PNG，按 data URL 的 MIME 决定扩展名
      const ext = String(dataUrl).startsWith('data:image/jpeg') ? 'jpg' : 'png';
      const link = document.createElement('a');
      link.href = dataUrl as string;
      link.download = `${name}-车辆登记二维码.${ext}`;
      link.click();
      createMessage.success('二维码已下载');
    } finally {
      qrLoading.value = false;
    }
  }

  const treeData = ref<any[]>([]);
  const selectedKeys = ref<string[]>([]);
  const currentOrgId = ref<string | undefined>(undefined);
  const BasicTreeRef = ref<any>(null);

  const [registerTable, { reload }] = useTable({
    title: '临时车辆登记',
    api: (params) => {
      if (!currentOrgId.value) {
        return Promise.resolve({ records: [], total: 0 });
      }
      return vehiclePage({ ...params, orgId: currentOrgId.value });
    },
    columns,
    formConfig: {
      labelWidth: 80,
      schemas: searchFormSchema,
      autoSubmitOnEnter: true,
    },
    isTreeTable: false,
    pagination: true,
    striped: true,
    useSearchForm: true,
    showTableSetting: true,
    bordered: true,
    showIndexColumn: false,
    canResize: false,
    actionColumn: {
      title: '操作',
      dataIndex: 'action',
      fixed: 'right',
      width: 120,
    },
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

  const handleLeave = (record: Recordable) => {
    vehicleLeave(record.id).then(() => {
      createMessage.success('已标记离场');
      reload();
    });
  };
</script>

<style scoped lang="less">
  .vehicle-list {
    :deep .ant-tree {
      padding: 10px;
    }
    .vben-basic-table {
      padding: 0;
    }
  }
</style>
