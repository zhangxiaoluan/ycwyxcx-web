<template>
  <div class="flex p-4 access-log-page">
    <!-- 左侧组织机构树：按选中组织过滤门禁操作记录 -->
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
            <Tag :color="actionColor[record.action] || 'default'">{{ actionLabel[record.action] || record.action }}</Tag>
          </template>
          <template v-if="column.key === 'source'">
            <Tag :color="isAppSource(record) ? 'blue' : 'purple'">
              {{ isAppSource(record) ? '小程序' : '物业后台' }}
            </Tag>
          </template>
          <template v-if="column.key === 'result'">
            <Tag :color="isSuccess(record) ? 'green' : 'red'">
              {{ isSuccess(record) ? '成功' : '失败' }}
            </Tag>
            <div v-if="!isSuccess(record)" class="fail-reason">{{ record.failReason }}</div>
          </template>
        </template>
      </BasicTable>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted, unref } from 'vue';
  import { Tag } from 'ant-design-vue';
  import { BasicTree } from '@/components/Tree';
  import { BasicTable, useTable } from '@/components/Table';
  import { logPage } from '@/api/Page/access';
  import { orgList } from '@/api/sys/org';
  import { three } from '@/utils/three';
  import { logColumns } from './data';

  const actionLabel = { open: '开门', close: '关门', always_open: '常开', resume: '恢复' };
  const actionColor = { open: 'green', close: 'default', always_open: 'orange', resume: 'blue' };

  // 后端开启了 write_numbers_as_strings，数字字段是字符串
  function isAppSource(record: Recordable) {
    return Number(record.source) === 1;
  }
  function isSuccess(record: Recordable) {
    return Number(record.result) === 1;
  }

  // 左侧组织机构树
  const treeData = ref<any[]>([]);
  const selectedKeys = ref<string[]>([]);
  const currentOrgId = ref<string | undefined>(undefined);
  const BasicTreeRef = ref<any>(null);

  const [registerTable, { reload }] = useTable({
    title: '门禁操作记录',
    api: (params) => {
      if (!currentOrgId.value) {
        return Promise.resolve({ records: [], total: 0 });
      }
      return logPage({ ...params, orgId: currentOrgId.value });
    },
    columns: logColumns,
    pagination: true,
    striped: true,
    useSearchForm: false,
    showTableSetting: true,
    bordered: true,
    showIndexColumn: false,
    canResize: false,
  });

  onMounted(() => {
    handleOrgList();
  });

  async function handleOrgList() {
    const res = await orgList({});
    treeData.value = three(res);
    // 默认选中第一个叶子节点，避免首屏空白
    if (treeData.value.length > 0) {
      let targetNode = treeData.value[0] as any;
      while (targetNode?.children?.length > 0) {
        targetNode = targetNode.children[0];
      }
      selectedKeys.value = [targetNode?.id];
      currentOrgId.value = targetNode?.id;
    }
    await reload();
    unref(BasicTreeRef)?.expandAll(true);
  }

  function onTreeSelect(keys: string[]) {
    selectedKeys.value = keys;
    currentOrgId.value = keys[0];
    reload();
  }
</script>

<style scoped>
  .access-log-page {
    :deep .ant-tree {
      padding: 10px;
    }
    .vben-basic-table {
      padding: 0;
    }
  }
  .fail-reason {
    font-size: 12px;
    color: #999;
  }
</style>
