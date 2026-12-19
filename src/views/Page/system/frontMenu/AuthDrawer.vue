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
    <div class="mt-2 text-gray-400 text-xs">保存 = 勾选的角色获得该菜单；取消勾选的角色移除该菜单</div>
  </BasicDrawer>
</template>
<script lang="ts" setup>
  import { ref, computed } from 'vue';
  import { message } from 'ant-design-vue';
  import { BasicForm, useForm } from '@/components/Form';
  import { BasicDrawer, useDrawerInner } from '@/components/Drawer';
  import { allRoles } from '@/api/sys/role';
  import { frontRoleMenuPage, frontRoleMenuAdd, frontRoleMenuDel } from '@/api/Page/system';

  const emit = defineEmits(['success', 'register']);

  const menuRecord = ref<Recordable | null>(null);
  // 已有绑定 id 映射：roleId -> 绑定记录id
  const existingBindIds = ref<Record<string, string>>({});

  const [registerForm, { setFieldsValue, validate, getFieldsValue }] = useForm({
    labelWidth: 90,
    schemas: [
      {
        field: 'roleIds',
        label: '授权角色',
        component: 'ApiSelect',
        required: false,
        colProps: { span: 24 },
        componentProps: {
          api: allRoles,
          mode: 'multiple',
          resultField: 'result',
          labelField: 'name',
          valueField: 'id',
          immediate: true,
          placeholder: '选择可看到该菜单的角色',
        },
      },
    ],
    showActionButtonGroup: false,
    baseColProps: { span: 24 },
  });

  const [registerDrawer, { setDrawerProps, closeDrawer }] = useDrawerInner(async (data) => {
    menuRecord.value = data.record || null;
    existingBindIds.value = {};
    setDrawerProps({ confirmLoading: false });

    // 拉取角色绑定（拉全量后客户端按 menuId 精确匹配，
    // 避免服务端按菜单名模糊匹配的前缀误判和分页截断导致重复插入）
    try {
      const res = await frontRoleMenuPage({ current: 1, size: 500 });
      const records = res?.records || [];
      const bound: string[] = [];
      records.forEach((r) => {
        if (r.menuId != null && String(r.menuId) === String(menuRecord.value?.id)) {
          bound.push(String(r.roleId));
          existingBindIds.value[String(r.roleId)] = r.id;
        }
      });
      await setFieldsValue({ roleIds: bound });
    } catch (e) {
      await setFieldsValue({ roleIds: [] });
    }
  });

  const getTitle = computed(() => `角色授权：${menuRecord.value?.title || ''}`);

  async function handleSubmit() {
    try {
      await validate();
      setDrawerProps({ confirmLoading: true });
      const { roleIds } = await getFieldsValue();
      const selected = new Set((roleIds || []).map(String));
      const menuId = menuRecord.value?.id;

      // 新增：勾选了但之前没有绑定
      for (const roleId of selected) {
        if (!existingBindIds.value[roleId]) {
          await frontRoleMenuAdd({ roleId, menuId });
        }
      }
      // 删除：之前有绑定但现在取消勾选
      for (const [roleId, bindId] of Object.entries(existingBindIds.value)) {
        if (!selected.has(roleId)) {
          await frontRoleMenuDel(bindId);
        }
      }

      closeDrawer();
      emit('success');
      message.success('授权已更新');
    } catch (e) {
      console.warn('授权保存失败', e);
    } finally {
      setDrawerProps({ confirmLoading: false });
    }
  }
</script>
