<template>
  <div class="flex p-4 wenjuan-list">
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
          <a-button type="primary" @click="handleCreate"> 新建问卷 </a-button>
        </template>

        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <TableAction
              :actions="[
                {
                  icon: 'ant-design:rocket-outlined',
                  label: '发布',
                  ifShow: record.status === 0,
                  onClick: handlePublish.bind(null, record),
                },
                {
                  icon: 'ant-design:bar-chart-outlined',
                  label: '统计',
                  ifShow: record.status !== 0,
                  onClick: handleStats.bind(null, record),
                },
                {
                  icon: 'ant-design:edit-outlined',
                  label: '编辑',
                  ifShow: record.status === 0,
                  onClick: handleEdit.bind(null, record),
                },
                {
                  icon: 'ant-design:stop-outlined',
                  label: '结束',
                  ifShow: record.status === 1,
                  onClick: handleFinish.bind(null, record),
                },
                {
                  icon: 'ant-design:delete-outlined',
                  color: 'error',
                  label: '删除',
                  ifShow: record.status === 0,
                  popConfirm: {
                    title: '是否删除该问卷？',
                    placement: 'left',
                    confirm: handleDelete.bind(null, record),
                  },
                },
              ]"
            />
          </template>
        </template>
      </BasicTable>
    </div>

    <EditDrawer @register="registerDrawer" @success="handleSuccess" />
    <StatsDrawer @register="registerStatsDrawer" />
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted, unref } from 'vue';
  import { BasicTable, useTable, TableAction } from '@/components/Table';
  import { BasicTree } from '@/components/Tree';
  import { useDrawer } from '@/components/Drawer';
  import EditDrawer from './EditDrawer.vue';
  import StatsDrawer from './StatsDrawer.vue';
  import { columns, searchFormSchema } from './data';
  import { orgList } from '@/api/sys/org';
  import { three } from '@/utils/three';
  import { useMessage } from '@/hooks/web/useMessage';
  import { surveyPage, surveyPublish, surveyFinish, surveyDelete } from '@/api/Page/community';
  import { enabledCommunities } from '@/api/Page/xiaoqu';

  const { createMessage } = useMessage();

  const treeData = ref<any[]>([]);
  const communities = ref<any[]>([]);
  const selectedKeys = ref<string[]>([]);
  const currentOrgId = ref<string | undefined>(undefined);
  const BasicTreeRef = ref<any>(null);

  const [registerDrawer, { openDrawer }] = useDrawer();
  const [registerStatsDrawer, { openDrawer: openStatsDrawer }] = useDrawer();

  const [registerTable, { reload }] = useTable({
    title: '问卷调查',
    api: (params) => {
      if (!currentOrgId.value) {
        return Promise.resolve({ records: [], total: 0 });
      }
      return surveyPage({ ...params, orgId: currentOrgId.value });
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
    const [res, commList] = await Promise.all([
      orgList({}),
      enabledCommunities().catch(() => []),
    ]);
    communities.value = commList || [];
    const data = three(res);
    treeData.value = data;
    if (data.length > 0) {
      // 默认选中根组织：展示平台级（全部小区）+ 当前组织子树内所有小区的问卷
      const targetNode = data[0] as any;
      selectedKeys.value = [targetNode?.id];
      currentOrgId.value = targetNode?.id;
    }
    await reload();
    unref(BasicTreeRef)?.expandAll(true);
  };

  function onTreeSelect(keys: string[]) {
    if (!keys || !keys.length) return;
    selectedKeys.value = keys;
    currentOrgId.value = keys[0];
    reload();
  }

  function handleCreate() {
    // 若当前组织节点直接对应某个小区，新建时自动预选该小区
    const matched = communities.value.find((c) => String(c.orgId) === String(currentOrgId.value));
    openDrawer(true, { isUpdate: false, defaultCommunityId: matched ? matched.id : undefined });
  }

  function handleEdit(record: Recordable) {
    openDrawer(true, { record, isUpdate: true });
  }

  function handleStats(record: Recordable) {
    openStatsDrawer(true, { record });
  }

  const handlePublish = (record: Recordable) => {
    surveyPublish(record.id).then(() => {
      createMessage.success('已发布');
      reload();
    });
  };

  const handleFinish = (record: Recordable) => {
    surveyFinish(record.id).then(() => {
      createMessage.success('已结束');
      reload();
    });
  };

  const handleDelete = (record: Recordable) => {
    surveyDelete(record.id).then(() => {
      createMessage.success('已删除');
      reload();
    });
  };

  function handleSuccess() {
    reload();
  }
</script>

<style scoped lang="less">
  .wenjuan-list {
    :deep .ant-tree {
      padding: 10px;
    }
    .vben-basic-table {
      padding: 0;
    }
  }
</style>
