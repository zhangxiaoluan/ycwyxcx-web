<template>
  <div class="p-4">
    <BasicTable @register="registerTable">
      <template #toolbar>
        <a-button type="primary" @click="handleCreate">新增商户号</a-button>
      </template>

      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'action'">
          <TableAction
            :actions="[
              { icon: 'clarity:note-edit-line', label: '编辑', onClick: handleEdit.bind(null, record) },
              {
                icon: 'ant-design:api-outlined',
                label: '测试连接',
                popConfirm: {
                  title: '向微信发起一次只读连接测试？（不下单、不扣款）',
                  placement: 'left',
                  confirm: handleTest.bind(null, record),
                },
              },
              { icon: 'ant-design:link-outlined', label: '绑定小区', onClick: handleBind.bind(null, record) },
              {
                icon: 'ant-design:disconnect-outlined',
                label: '解绑小区',
                onClick: handleUnbind.bind(null, record),
              },
              {
                icon: 'ant-design:delete-outlined',
                label: '删除',
                color: 'error',
                popConfirm: {
                  title: '删除后请确认没有小区仍绑定此商户号，是否继续？',
                  placement: 'left',
                  confirm: handleDelete.bind(null, record),
                },
              },
            ]"
          />
        </template>
      </template>
    </BasicTable>

    <WechatMerchantDrawer @register="registerDrawer" @success="handleSuccess" />
    <BindCommunityDrawer @register="registerBindDrawer" @success="handleSuccess" />
  </div>
</template>

<script lang="ts" setup>
  import { message } from 'ant-design-vue';
  import { BasicTable, useTable, TableAction } from '@/components/Table';
  import { useDrawer } from '@/components/Drawer';
  import {
    getWechatMerchantPage,
    deleteWechatMerchant,
    testWechatMerchant,
  } from '@/api/payment/wechatMerchant';
  import WechatMerchantDrawer from './WechatMerchantDrawer.vue';
  import BindCommunityDrawer from './BindCommunityDrawer.vue';
  import { columns, searchFormSchema } from './data';

  const [registerDrawer, { openDrawer }] = useDrawer();
  const [registerBindDrawer, { openDrawer: openBindDrawer }] = useDrawer();

  const [registerTable, { reload }] = useTable({
    title: '物业微信商户号配置',
    api: getWechatMerchantPage,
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
      width: 460,
    },
  });

  function handleCreate() {
    openDrawer(true, { isUpdate: false });
  }

  function handleEdit(record: Recordable) {
    openDrawer(true, { record, isUpdate: true });
  }

  function handleBind(record: Recordable) {
    openBindDrawer(true, { record, mode: 'bind' });
  }

  function handleUnbind(record: Recordable) {
    openBindDrawer(true, { record, mode: 'unbind' });
  }

  async function handleTest(record: Recordable) {
    const hide = message.loading('正在测试与微信支付的连通性...', 0);
    try {
      const tip = await testWechatMerchant(record.id);
      message.success(typeof tip === 'string' && tip ? tip : '连接测试成功', 8);
    } finally {
      hide();
    }
  }

  async function handleDelete(record: Recordable) {
    await deleteWechatMerchant(record.id);
    message.success('删除成功');
    reload();
  }

  function handleSuccess() {
    reload();
  }
</script>
