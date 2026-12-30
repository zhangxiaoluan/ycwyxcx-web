<template>
  <div class="p-4">
    <BasicTable @register="registerTable" />
  </div>
</template>

<script lang="ts" setup>
  import { BasicTable, useTable } from '@/components/Table';
  import { columns } from './data';
  import { announcementPage } from '@/api/Page/gonggao';

  /**
   * 阅读统计：仅作公告数据展示。
   * 历史遗留：此前该页误用了「管理员管理」的编辑抽屉与重置密码按钮（接口本就不存在，
   * 且公告记录的 id 会被误当管理员 id 提交，存在误改管理员风险），现已移除这些操作入口。
   */
  const [registerTable] = useTable({
    title: '阅读统计',
    api: announcementPage,
    columns,
    isTreeTable: false,
    pagination: true,
    striped: true,
    useSearchForm: false,
    showTableSetting: true,
    bordered: true,
    showIndexColumn: false,
    canResize: false,
  });
</script>

<style></style>
