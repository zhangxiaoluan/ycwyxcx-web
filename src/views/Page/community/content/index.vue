<template>
  <div class="flex p-4 content-list">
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
      <!--      <template #toolbar>-->
      <!--        <a-button type="primary" @click="handleCreate"> 添加 </a-button>-->
      <!--      </template>-->

      <!--      <template #bodyCell="{ column, record }">-->
      <!--        <template v-if="column.key === 'action'">-->
      <!--          <TableAction-->
      <!--            :actions="[-->
      <!--              {-->
      <!--                icon: 'clarity:note-edit-line',-->
      <!--                label: '编辑',-->
      <!--                onClick: handleEdit.bind(null, record),-->
      <!--              },-->
      <!--              {-->
      <!--                icon: 'ant-design:sync-outlined',-->
      <!--                label: '密码重置',-->
      <!--                color: 'warning',-->
      <!--                popConfirm: {-->
      <!--                  title: '是否重置密码？',-->
      <!--                  placement: 'left',-->
      <!--                  confirm: restPas.bind(null, record),-->
      <!--                },-->
      <!--              },-->
      <!--            ]"-->
      <!--          />-->
      <!--        </template>-->
      <!--      </template>-->
    </BasicTable>
    </div>

    <!--    <FormDrawer @register="registerDrawer" @success="handleSuccess" />-->
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted, unref } from 'vue';
  import { BasicTable, useTable } from '@/components/Table';
  import { BasicTree } from '@/components/Tree';
  // import { useDrawer } from '@/components/Drawer';
  // import FormDrawer from './FormDrawer.vue';
  import { columns } from './data';
  import { communityPage } from '@/api/Page/community';
  import { orgList } from '@/api/sys/org';
  import { three } from '@/utils/three';

  // const [registerDrawer, { openDrawer }] = useDrawer();

  const treeData = ref<any[]>([]);
  const selectedKeys = ref<string[]>([]);
  const currentOrgId = ref<string | undefined>(undefined);
  const BasicTreeRef = ref<any>(null);

  const [registerTable, { reload }] = useTable({
    title: '社区',
    api: (params) => {
      if (!currentOrgId.value) {
        return Promise.resolve({ records: [], total: 0 });
      }
      return communityPage({ ...params, orgId: currentOrgId.value });
    },
    columns,
    isTreeTable: false,
    pagination: true,
    striped: true,
    useSearchForm: false,
    showTableSetting: true,
    bordered: true,
    showIndexColumn: false,
    canResize: false,
    // actionColumn: {
    //   title: '操作',
    //   dataIndex: 'action',
    //   // slots: { customRender: 'action' },
    //   fixed: 'right',
    // },
  });

  // // 新增
  // function handleCreate() {
  //   openDrawer(true, {
  //     isUpdate: false,
  //   });
  // }

  // // 编辑
  // function handleEdit(record: Recordable) {
  //   openDrawer(true, {
  //     record,
  //     isUpdate: true,
  //   });
  // }

  // function handleSuccess() {
  //   reload();
  // }

  // function onFetchSuccess() {
  //   // 演示默认展开所有表项
  //   nextTick(expandAll);
  // }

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
</script>

<style scoped lang="less">
  .content-list {
    :deep .ant-tree {
      padding: 10px;
    }
    .vben-basic-table {
      padding: 0;
    }
  }
</style>
