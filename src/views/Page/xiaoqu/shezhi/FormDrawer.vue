<template>
  <BasicDrawer
    v-bind="$attrs"
    @register="registerDrawer"
    showFooter
    :title="getTitle"
    width="40%"
    @ok="handleSubmit"
  >
    <BasicForm @register="registerForm" />
  </BasicDrawer>
</template>
<script lang="ts" setup>
  import { ref, computed, unref } from 'vue';
  import { message } from 'ant-design-vue';
  import { BasicForm, useForm } from '@/components/Form';
  import { formSchema } from './data';
  import { BasicDrawer, useDrawerInner } from '@/components/Drawer';
  import { communityConfigSave } from '@/api/Page/xiaoqu';

  const emit = defineEmits(['success', 'register']);

  const isUpdate = ref(false);
  const selfId = ref(null);

  const [registerForm, { resetFields, setFieldsValue, validate }] = useForm({
    labelWidth: 100,
    schemas: formSchema,
    showActionButtonGroup: false,
    baseColProps: { span: 24 },
  });

  const [registerDrawer, { setDrawerProps, closeDrawer }] = useDrawerInner(async (data) => {
    await resetFields();
    selfId.value = null;
    setDrawerProps({ confirmLoading: false });

    isUpdate.value = !!data?.isUpdate;

    if (unref(isUpdate)) {
      const record = data.record;
      selfId.value = record.id;
      await setFieldsValue({
        communityId: record.communityId != null ? String(record.communityId) : '0',
        configKey: record.configKey,
        configValue: record.configValue,
        description: record.description,
      });
    }
  });

  const getTitle = computed(() => (!unref(isUpdate) ? '新增配置' : '编辑配置'));

  async function handleSubmit() {
    try {
      const values = await validate();
      setDrawerProps({ confirmLoading: true });
      await communityConfigSave({
        ...(selfId.value ? { id: selfId.value } : {}),
        ...values,
      });
      closeDrawer();
      emit('success');
      message.success('成功');
    } catch (e) {
      console.warn('表单校验失败');
    } finally {
      setDrawerProps({ confirmLoading: false });
    }
  }
</script>
