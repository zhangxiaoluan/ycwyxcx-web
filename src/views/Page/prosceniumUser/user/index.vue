<template>
  <div class="flex p-4 user-home">
    <!-- 左侧组织树：按组织/小区筛选用户 -->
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

    <div class="min-w-0 flex-1">
      <BasicTable @register="registerTable">
        <!-- 操作 -->
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <TableAction
              :actions="[
                {
                  icon: 'ant-design:delete-outlined',
                  color: 'error',
                  label: '删除',
                  popConfirm: {
                    title: '是否确认删除',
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
  </div>
</template>
<script lang="ts" setup>
  import { ref, onMounted, unref } from 'vue';
  import { BasicTree } from '@/components/Tree';
  import { BasicTable, useTable, TableAction } from '@/components/Table';
  import { columns, searFormSchemas } from './user.data';
  import { userPage, delUser } from '@/api/Page/prosceniumUser/user/';
  import { useMessage } from '@/hooks/web/useMessage';
  import { orgList } from '@/api/sys/org';
  import { three } from '@/utils/three';

  const { createMessage } = useMessage();

  const treeData = ref<any[]>([]);
  const selectedKeys = ref<string[]>([]);
  const currentOrgId = ref<string | undefined>(undefined);
  const BasicTreeRef = ref<any>(null);

  const [registerTable, { reload }] = useTable({
    title: '用户管理',
    api: (params) => {
      if (!currentOrgId.value) {
        return Promise.resolve({ records: [], total: 0 });
      }
      return userPage({ ...params, orgId: currentOrgId.value });
    },
    columns,
    formConfig: {
      labelWidth: 80,
      schemas: searFormSchemas,
    },
    useSearchForm: true,
    isTreeTable: false,
    pagination: true,
    canResize: false,
    showTableSetting: true,
    showIndexColumn: false,
    actionColumn: {
      width: 150,
      title: '操作',
      dataIndex: 'action',
      fixed: undefined,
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

  // 删除
  const handleDelete = (v) => {
    delUser(v.id).then((res) => {
      res ? createMessage.success('删除成功！') : createMessage.error('删除失败！');
      reload();
    });
  };
</script>
<style lang="less" scoped>
  .user-home {
    height: 100%;
    overflow: hidden;

    :deep .ant-tree {
      padding: 10px;
    }

    .vben-basic-table {
      padding: 0;
    }
  }
</style>