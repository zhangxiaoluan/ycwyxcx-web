<template>
  <div class="flex p-4 neirong-list">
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
        <a-button type="primary" @click="handleCreate"> 添加 </a-button>
      </template>

      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'roles'">
          <Tag
            color="#0960BD"
            v-for="(item, index) in record['roles']"
            :key="index"
            class="!mr-2 !mb-2"
          >
            {{ item.roleName }}
          </Tag>
        </template>

        <template v-if="column.key === 'priority'">
          <Tag :color="record.priority === 2 ? 'red' : record.priority === 1 ? 'orange' : 'default'">
            {{ record.priority === 2 ? '紧急' : record.priority === 1 ? '重要' : '普通' }}
          </Tag>
        </template>

        <template v-if="column.key === 'status'">
          <Tag :color="record.status === 1 ? 'green' : record.status === 2 ? 'orange' : 'default'">
            {{ record.status === 1 ? '已发布' : record.status === 2 ? '已撤回' : '草稿' }}
          </Tag>
        </template>

        <template v-if="column.key === 'isTop'">
          <Tag :color="record.isTop === 1 ? 'blue' : 'default'">
            {{ record.isTop === 1 ? '置顶' : '普通' }}
          </Tag>
        </template>

        <template v-if="column.key === 'action'">
          <TableAction
            :actions="[
              {
                icon: 'ant-design:cloud-upload-outlined',
                label: '发布',
                ifShow: record.status !== 1,
                onClick: handlePublish.bind(null, record),
              },
              {
                icon: 'ant-design:rollback-outlined',
                label: '撤回',
                ifShow: record.status === 1,
                onClick: handleWithdraw.bind(null, record),
              },
              {
                icon: 'clarity:note-edit-line',
                label: '编辑',
                ifShow: record.status !== 1,
                onClick: handleEdit.bind(null, record),
              },
              {
                icon: 'ant-design:delete-outlined',
                color: 'error',
                label: '删除',
                popConfirm: {
                  title: '是否删除？',
                  placement: 'left',
                  confirm: restPas.bind(null, record),
                },
              },
            ]"
          />
        </template>
      </template>
    </BasicTable>
    </div>

    <FormDrawer @register="registerDrawer" @success="handleSuccess" />
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted, unref } from 'vue';
  import { Tag, message } from 'ant-design-vue';
  import { BasicTable, useTable, TableAction } from '@/components/Table';
  import { BasicTree } from '@/components/Tree';
  import { useDrawer } from '@/components/Drawer';
  import FormDrawer from './FormDrawer.vue';
  import { columns, searchFormSchema } from './data';
  import { announcementPage, announcementDel, announcementPublish, announcementWithdraw } from '@/api/Page/gonggao';
  import { orgList } from '@/api/sys/org';
  import { three } from '@/utils/three';

  const treeData = ref<any[]>([]);
  const selectedKeys = ref<string[]>([]);
  const currentOrgId = ref<string | undefined>(undefined);
  const BasicTreeRef = ref<any>(null);

  const [registerDrawer, { openDrawer }] = useDrawer();

  const [registerTable, { reload }] = useTable({
    title: '内容列表',
    api: (params) => {
      if (!currentOrgId.value) {
        return Promise.resolve({ records: [], total: 0 });
      }
      return announcementPage({ ...params, orgId: currentOrgId.value });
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
      // slots: { customRender: 'action' },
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

  // 发布
  const handlePublish = (record: Recordable) => {
    announcementPublish(record.id).then(() => {
      message.success('发布成功');
      reload();
    });
  };

  // 撤回
  const handleWithdraw = (record: Recordable) => {
    announcementWithdraw(record.id).then(() => {
      message.success('已撤回');
      reload();
    });
  };

  // 新增
  function handleCreate() {
    openDrawer(true, {
      isUpdate: false,
    });
  }

  // 编辑
  function handleEdit(record: Recordable) {
    openDrawer(true, {
      record,
      isUpdate: true,
    });
  }

  // 删除
  const restPas = (record: Recordable) => {
    announcementDel(record.id).then(() => {
      message.success('成功');
      reload();
    });
  };

  function handleSuccess() {
    reload();
  }
</script>

<style scoped lang="less">
  .neirong-list {
    :deep .ant-tree {
      padding: 10px;
    }
    .vben-basic-table {
      padding: 0;
    }
  }
</style>
