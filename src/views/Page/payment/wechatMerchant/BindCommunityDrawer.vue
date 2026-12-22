<template>
  <BasicDrawer
    v-bind="$attrs"
    @register="registerDrawer"
    showFooter
    :title="getTitle"
    width="480px"
    @ok="handleSubmit"
  >
    <BasicForm @register="registerForm" />
    <a-alert
      v-if="currentBindingTip"
      type="info"
      :message="currentBindingTip"
      show-icon
      style="margin-top: 12px"
    />
  </BasicDrawer>
</template>
<script lang="ts">
  import { defineComponent, ref, computed, unref } from 'vue';
  import { message } from 'ant-design-vue';
  import { BasicForm, useForm } from '@/components/Form/index';
  import { BasicDrawer, useDrawerInner } from '@/components/Drawer';
  import {
    bindCommunityMerchant,
    unbindCommunityMerchant,
    getCommunityMerchantBinding,
  } from '@/api/payment/wechatMerchant';
  import { orgList } from '@/api/sys/org';
  import { three } from '@/utils/three';

  export default defineComponent({
    name: 'BindCommunityDrawer',
    components: { BasicDrawer, BasicForm },
    emits: ['success', 'register'],
    setup(_, { emit }) {
      const merchantId = ref<string>('');
      const mode = ref<'bind' | 'unbind'>('bind');
      const currentBindingTip = ref('');

      function toSelectData(nodes: any[]): any[] {
        if (!nodes) return [];
        return nodes.map((n) => ({
          title: n.name,
          value: n.id,
          children: toSelectData(n.children),
        }));
      }

      async function handleCommunityChange(val: any) {
        currentBindingTip.value = '';
        if (!val || unref(mode) === 'unbind') return;
        try {
          const boundId = await getCommunityMerchantBinding(val);
          if (boundId != null && boundId !== '') {
            currentBindingTip.value =
              String(boundId) === unref(merchantId)
                ? '该小区当前已绑定此商户号'
                : '该小区当前已绑定其他商户号配置，确认绑定后将覆盖';
          } else {
            currentBindingTip.value = '该小区当前未绑定收款商户号';
          }
        } catch (e) {
          currentBindingTip.value = '';
        }
      }

      const communitySchema = {
        field: 'communityId',
        label: '选择小区',
        component: 'TreeSelect',
        required: true,
        componentProps: {
          treeData: [] as any[],
          treeDefaultExpandAll: true,
          allowClear: true,
          placeholder: '选择小区',
          onChange: handleCommunityChange,
        },
      };

      const [registerForm, { resetFields, validate, updateSchema, setFieldsValue }] = useForm({
        labelWidth: 90,
        showActionButtonGroup: false,
        baseColProps: { span: 24 },
        schemas: [communitySchema as any],
      });

      const [registerDrawer, { setDrawerProps, closeDrawer }] = useDrawerInner(async (data) => {
        await resetFields();
        setDrawerProps({ confirmLoading: false });
        currentBindingTip.value = '';
        merchantId.value = String(data.record.id);
        mode.value = data.mode === 'unbind' ? 'unbind' : 'bind';
        const res = await orgList({});
        updateSchema({
          field: 'communityId',
          componentProps: {
            treeData: toSelectData(three(res)),
            onChange: handleCommunityChange,
          },
        });
        await setFieldsValue({ communityId: undefined });
      });

      const getTitle = computed(() => (unref(mode) === 'bind' ? '绑定收款小区' : '解除小区绑定'));

      async function handleSubmit() {
        try {
          const values = await validate();
          setDrawerProps({ confirmLoading: true });
          if (mode.value === 'bind') {
            await bindCommunityMerchant({
              communityId: values.communityId,
              merchantConfigId: merchantId.value,
            });
            message.success('绑定成功');
          } else {
            await unbindCommunityMerchant({ communityId: values.communityId });
            message.success('已解除绑定');
          }
          closeDrawer();
          emit('success');
        } finally {
          setDrawerProps({ confirmLoading: false });
        }
      }

      return { registerDrawer, registerForm, getTitle, handleSubmit, currentBindingTip };
    },
  });
</script>
