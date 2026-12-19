<template>
  <BasicDrawer
    v-bind="$attrs"
    @register="registerDrawer"
    showFooter
    :title="getTitle"
    width="45%"
    @ok="handleSubmit"
  >
    <Descriptions title="反馈内容" size="small" bordered :column="2" class="mb-6">
      <DescriptionsItem label="提交人" :span="1">
        {{ record?.userName }}（{{ record?.userPhone || '无电话' }}）
      </DescriptionsItem>
      <DescriptionsItem label="提交时间" :span="1">{{ record?.createdAt }}</DescriptionsItem>
      <DescriptionsItem label="类型" :span="1">{{ record?.type }}</DescriptionsItem>
      <DescriptionsItem label="紧急度" :span="1">{{ record?.urgency }}</DescriptionsItem>
      <DescriptionsItem label="标题" :span="2">{{ record?.title }}</DescriptionsItem>
      <DescriptionsItem label="内容" :span="2">{{ record?.content }}</DescriptionsItem>
      <DescriptionsItem label="联系方式" :span="2">{{ record?.contact || '-' }}</DescriptionsItem>
      <DescriptionsItem v-if="record?.reply" label="上次回复" :span="2">
        {{ record.reply }}（{{ record.replierName }} {{ record.replyTime }}）
      </DescriptionsItem>
    </Descriptions>

    <BasicForm @register="registerForm" />
  </BasicDrawer>
</template>
<script lang="ts" setup>
  import { ref, computed, unref } from 'vue';
  import { message } from 'ant-design-vue';
  import { Descriptions, DescriptionsItem } from 'ant-design-vue';
  import { BasicForm, useForm } from '@/components/Form';
  import { BasicDrawer, useDrawerInner } from '@/components/Drawer';
  import { replyFormSchema } from './data';
  import { feedbackReply } from '@/api/Page/community';

  const emit = defineEmits(['success', 'register']);

  const record = ref<Recordable | null>(null);

  const [registerForm, { resetFields, setFieldsValue, validate }] = useForm({
    labelWidth: 90,
    schemas: replyFormSchema,
    showActionButtonGroup: false,
    baseColProps: { span: 24 },
  });

  const [registerDrawer, { setDrawerProps, closeDrawer }] = useDrawerInner(async (data) => {
    await resetFields();
    record.value = data.record || null;
    setFieldsValue({ reply: '', close: false });
    setDrawerProps({ confirmLoading: false });
  });

  const getTitle = computed(() => '回复反馈');

  async function handleSubmit() {
    try {
      const values = await validate();
      setDrawerProps({ confirmLoading: true });
      await feedbackReply({
        id: record.value?.id,
        reply: values.reply,
        close: values.close === true,
      });
      closeDrawer();
      emit('success');
      message.success('回复成功');
    } catch (e) {
      console.warn('表单校验失败');
    } finally {
      setDrawerProps({ confirmLoading: false });
    }
  }
</script>
