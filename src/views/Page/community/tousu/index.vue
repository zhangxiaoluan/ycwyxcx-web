<template>
  <div class="flex p-4 tousu-list">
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
          <template v-if="column.key === 'action'">
            <TableAction
              :actions="[
                {
                  icon: 'ant-design:message-outlined',
                  label: record.status === 0 ? '回复' : '再次回复',
                  onClick: handleReply.bind(null, record),
                },
                {
                  icon: 'ant-design:check-outlined',
                  label: '完结',
                  ifShow: record.status !== 2,
                  onClick: handleClose.bind(null, record),
                },
              ]"
            />
          </template>
        </template>
      </BasicTable>
    </div>

    <ReplyDrawer @register="registerDrawer" @success="handleSuccess" />
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted, unref } from 'vue';
  import { BasicTable, useTable, TableAction } from '@/components/Table';
  import { BasicTree } from '@/components/Tree';
  import { useDrawer } from '@/components/Drawer';
  import ReplyDrawer from './ReplyDrawer.vue';
  import { columns, searchFormSchema } from './data';
  import { feedbackPage, feedbackClose } from '@/api/Page/community';
  import { orgList } from '@/api/sys/org';
  import { three } from '@/utils/three';
  import { useMessage } from '@/hooks/web/useMessage';

  const { createMessage } = useMessage();

  const treeData = ref<any[]>([]);
  const selectedKeys = ref<string[]>([]);
  const currentOrgId = ref<string | undefined>(undefined);
  const BasicTreeRef = ref<any>(null);

  const [registerDrawer, { openDrawer }] = useDrawer();

  const [registerTable, { reload }] = useTable({
    title: '意见反馈',
    api: (params) => {
      if (!currentOrgId.value) {
        return Promise.resolve({ records: [], total: 0 });
      }
      return feedbackPage({ ...params, orgId: currentOrgId.value });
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
    actionColumn: {
      title: '操作',
      dataIndex: 'action',
      fixed: 'right',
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

  // 回复
  function handleReply(record: Recordable) {
    openDrawer(true, { record });
  }

  // 完结
  function handleClose(record: Recordable) {
    feedbackClose(record.id).then(() => {
      createMessage.success('已完结');
      reload();
    });
  }

  function handleSuccess() {
    reload();
  }
</script>

<style scoped lang="less">
  .tousu-list {
    :deep .ant-tree {
      padding: 10px;
    }
    .vben-basic-table {
      padding: 0;
    }
  }
</style>
