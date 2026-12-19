<template>
  <BasicDrawer
    v-bind="$attrs"
    @register="registerDrawer"
    showFooter
    :title="getTitle"
    width="30%"
    @ok="handleSubmit"
  >
    <BasicForm @register="registerForm" />
  </BasicDrawer>
</template>
<script lang="ts" setup>
  import { ref, computed, unref } from 'vue';
  import { message } from 'ant-design-vue';
  import { BasicForm, useForm } from '@/components/Form/index';
  import { formSchema } from './data';
  import { BasicDrawer, useDrawerInner } from '@/components/Drawer';
  import { bindingAudit, bindingUnbind } from '@/api/Page/xiaoqu';

  let emit = defineEmits(['register', 'success']);

  const isUpdate = ref(true);

  const selfId = ref(null);

  const [registerForm, { resetFields, validate, updateSchema, setFieldsValue }] = useForm({
    labelWidth: 70,
    schemas: formSchema,
    showActionButtonGroup: false,
    baseColProps: { span: 24 },
  });

  const [registerDrawer, { changeOkLoading, setDrawerProps, closeDrawer }] = useDrawerInner(
    async (data) => {
      await resetFields();
      isUpdate.value = !!data?.isUpdate;
      selfId.value = data.record.id;
      await updateSchema([
        { field: 'status', ifShow: unref(isUpdate) },
        { field: 'auditRemark', ifShow: unref(isUpdate) },
        { field: 'remark', ifShow: !unref(isUpdate) },
      ]);
      if (unref(isUpdate)) {
        // 每次打开重置为"通过"，避免残留上一次的选择
        setFieldsValue({ status: '2' });
      }
    },
  );

  const getTitle = computed(() => (unref(isUpdate) ? '审核绑定' : '解除绑定'));

  // 提交代码
  async function handleSubmit() {
    try {
      const values = await validate();

      // 审核模式：拒绝时必须填写原因
      if (unref(isUpdate) && String(values.status) === '3' && !values.auditRemark?.trim()) {
        message.warning('拒绝时请填写审核备注（拒绝原因）');
        return;
      }

      unref(isUpdate) ? funApi(bindingAudit, { status: values.status || '2' }) : funApi(bindingUnbind);

      // eslint-disable-next-line no-inner-declarations
      function funApi(api: any, other = {}) {
        changeOkLoading(true);
        setDrawerProps({ loading: true });
        api({ ...values, bindingId: selfId.value, ...other })
          .then(() => {
            closeDrawer();
            emit('success');
            changeOkLoading(false);
            setDrawerProps({ loading: false });
          })
          .catch((e: any) => {
            changeOkLoading(false);
            setDrawerProps({ loading: false });
            // 业务错误（HTTP 200 + code!=200）抛出的是普通 Error，没有 response 字段
            const msg = e?.response?.data?.message || e?.message || '操作失败';
            message.warn(msg);
          });
      }
    } catch (e) {
      changeOkLoading(false);
      setDrawerProps({ loading: false });
      console.warn('请填写表单');
    }
  }
</script>
