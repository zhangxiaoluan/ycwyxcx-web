<template>
  <BasicDrawer
    v-bind="$attrs"
    @register="registerDrawer"
    showFooter
    :title="getTitle"
    width="40%"
    @ok="handleSubmit"
  >
    <BasicForm @register="registerForm">
      <!-- 图标：系统图标 / 上传图片 两用 -->
      <template #iconField="{ model, field }">
        <div>
          <a-radio-group v-model:value="iconMode" size="small" @change="onIconModeChange(model, field)">
            <a-radio-button value="icon">系统图标</a-radio-button>
            <a-radio-button value="image">上传图片</a-radio-button>
          </a-radio-group>
          <div class="mt-2">
            <a-select
              v-if="iconMode === 'icon'"
              :value="isUrl(model[field]) ? undefined : model[field]"
              :options="UVIEW_ICON_OPTIONS"
              show-search
              allow-clear
              placeholder="搜索或选择小程序内置图标"
              @change="(v) => (model[field] = v)"
            />
            <ImageUpload
              v-else
              :value="isUrl(model[field]) ? String(model[field]) : undefined"
              :api="uploadApi"
              :max-number="1"
              @update:value="(v) => onImageChange(model, field, v)"
            />
          </div>
        </div>
      </template>
    </BasicForm>
  </BasicDrawer>
</template>
<script lang="ts" setup>
  import { ref, computed, unref } from 'vue';
  import { message } from 'ant-design-vue';
  import { BasicForm, useForm } from '@/components/Form';
  import { formSchema, UVIEW_ICON_OPTIONS } from './data';
  import { BasicDrawer, useDrawerInner } from '@/components/Drawer';
  import { frontMenuAdd, frontMenuEdit } from '@/api/Page/system';
  import { ImageUpload } from '@/components/Upload';
  import { uploadApi } from '@/api/sys/upload';

  const emit = defineEmits(['success', 'register']);

  const isUpdate = ref(false);
  const selfId = ref(null);
  /** 图标录入模式：icon=系统图标名，image=上传图片URL */
  const iconMode = ref<'icon' | 'image'>('icon');

  function isUrl(v: any) {
    return typeof v === 'string' && /^https?:\/\//i.test(v);
  }

  function onIconModeChange(model: Recordable, field: string) {
    // 切换模式时清空旧值，避免图标名和图片地址混存
    model[field] = undefined;
  }

  function onImageChange(model: Recordable, field: string, v: any) {
    // ImageUpload 回传数组时取第一张，单值直接用
    const val = Array.isArray(v) ? (v[0] ?? undefined) : v;
    model[field] = val || undefined;
  }

  const [registerForm, { resetFields, setFieldsValue, validate }] = useForm({
    labelWidth: 90,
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
      iconMode.value = isUrl(record.icon) ? 'image' : 'icon';
      await setFieldsValue({
        name: record.name,
        title: record.title,
        type: record.type,
        icon: record.icon,
        url: record.url,
        module: record.module,
        style: record.style,
      });
    } else {
      iconMode.value = 'icon';
    }
  });

  const getTitle = computed(() => (!unref(isUpdate) ? '新增前台菜单' : '编辑前台菜单'));

  async function handleSubmit() {
    try {
      const values = await validate();
      setDrawerProps({ confirmLoading: true });
      if (unref(isUpdate) && selfId.value) {
        await frontMenuEdit({ ...values, id: selfId.value });
      } else {
        await frontMenuAdd(values);
      }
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
