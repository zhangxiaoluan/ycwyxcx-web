<template>
  <div class="flex p-4 fee-bill">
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
          <a-button type="primary" @click="handleCreate" :disabled="!currentOrgId">新增应收账单</a-button>
          <a-button @click="handleBatch" :disabled="!currentOrgId">批量生成</a-button>
        </template>

        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <TableAction
              :actions="[
                {
                  icon: 'clarity:note-edit-line',
                  label: '编辑',
                  ifShow: Number(record.status) === 0,
                  onClick: handleEdit.bind(null, record),
                },
                {
                  icon: 'ant-design:stop-outlined',
                  label: '作废',
                  color: 'error',
                  ifShow: Number(record.status) === 0,
                  popConfirm: {
                    title: '确认作废该待缴账单？',
                    placement: 'left',
                    confirm: handleVoid.bind(null, record),
                  },
                },
                {
                  icon: 'ant-design:sync-outlined',
                  label: '重试分账',
                  ifShow: canRetrySplit(record),
                  popConfirm: {
                    title: '对该已缴订单重新发起平台佣金分账？',
                    placement: 'left',
                    confirm: handleRetrySplit.bind(null, record),
                  },
                },
              ]"
            />
          </template>
        </template>
      </BasicTable>

      <BillDrawer @register="registerDrawer" @success="handleSuccess" />
      <BatchDrawer @register="registerBatchDrawer" @success="handleSuccess" />
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted, unref } from 'vue';
  import { message } from 'ant-design-vue';
  import { BasicTree } from '@/components/Tree';
  import { BasicTable, useTable, TableAction } from '@/components/Table';
  import { getFeeBillPage, voidFeeBill, retryBillSplit } from '@/api/fee/bill';
  import { useDrawer } from '@/components/Drawer';
  import { orgList } from '@/api/sys/org';
  import { closeParent, three } from '@/utils/three';
  import BillDrawer from './BillDrawer.vue';
  import BatchDrawer from './BatchDrawer.vue';
  import { columns, searchFormSchema } from './data';

  const treeData = ref<any[]>([]);
  const selectedKeys = ref<string[]>([]);
  const currentOrgId = ref<string | undefined>(undefined);
  const BasicTreeRef = ref<any>(null);

  const [registerDrawer, { openDrawer }] = useDrawer();
  const [registerBatchDrawer, { openDrawer: openBatchDrawer }] = useDrawer();

  const [registerTable, { reload }] = useTable({
    title: '应收账单管理',
    api: (params) => {
      if (!currentOrgId.value) {
        return Promise.resolve({ records: [], total: 0 });
      }
      return getFeeBillPage({ communityId: currentOrgId.value, ...params });
    },
    columns,
    pagination: true,
    striped: true,
    useSearchForm: true,
    formConfig: {
      labelWidth: 80,
      schemas: searchFormSchema,
      baseColProps: { xxl: 6, lg: 12, sm: 24, xs: 24 },
    },
    showTableSetting: true,
    bordered: true,
    showIndexColumn: true,
    canResize: false,
    actionColumn: {
      title: '操作',
      dataIndex: 'action',
      fixed: 'right',
      width: 210,
    },
  });

  onMounted(() => {
    handleOrgList();
  });

  const handleOrgList = async () => {
    const res = await orgList({});
    const data = three(res);
    closeParent(data);
    treeData.value = data;
    let targetNode = data[0] as any;
    while (targetNode?.children?.length > 0) {
      targetNode = targetNode.children[0];
    }
    const self = [targetNode?.id];
    selectedKeys.value = self;
    currentOrgId.value = self[0];
    await reload();
    unref(BasicTreeRef).expandAll(true);
  };

  function onTreeSelect(keys: string[]) {
    selectedKeys.value = keys;
    currentOrgId.value = keys[0];
    reload();
  }

  function handleBatch() {
    openBatchDrawer(true, { communityId: currentOrgId.value });
  }

  function handleCreate() {
    openDrawer(true, { isUpdate: false, communityId: currentOrgId.value });
  }

  function handleEdit(record: Recordable) {
    openDrawer(true, { record, isUpdate: true });
  }

  async function handleVoid(record: Recordable) {
    await voidFeeBill(record.id);
    message.success('作废成功');
    reload();
  }

  function canRetrySplit(record: Recordable) {
    return (
      Number(record.status) === 1 &&
      !!record.orderNo &&
      Number(record.platformAmount || 0) > 0 &&
      Number(record.splitStatus || 0) !== 1
    );
  }

  async function handleRetrySplit(record: Recordable) {
    await retryBillSplit(record.orderNo);
    message.success('分账成功');
    reload();
  }

  function handleSuccess() {
    reload();
  }
</script>

<style scoped lang="less">
  .fee-bill {
    :deep .ant-tree {
      padding: 10px;
    }
    .vben-basic-table {
      padding: 0;
    }
  }
</style>
