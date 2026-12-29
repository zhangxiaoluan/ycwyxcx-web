<template>
  <div class="flex p-4 staff-list">
    <div class="mr-3 w-1/5 min-w-[200px]">
      <BasicTree
        title="小区"
        :tree-data="treeData"
        :field-names="{ title: 'name', key: 'key', children: 'children' }"
        :default-expand-all="true"
        :selected-keys="selectedKeys"
        search
        @select="onTreeSelect"
      />
    </div>

    <div class="flex-1 min-w-0">
      <BasicTable @register="registerTable">
        <template #toolbar>
          <a-button type="primary" @click="handleAdd">新增员工</a-button>
        </template>

        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'openidBound'">
            <Tag :color="isOpenidBound(record) ? 'green' : 'orange'">
              {{ isOpenidBound(record) ? '已绑定' : '待登录激活' }}
            </Tag>
          </template>
          <template v-if="column.key === 'status'">
            <Tag :color="Number(record.status) === 1 ? 'green' : 'default'">
              {{ Number(record.status) === 1 ? '在职' : '停用' }}
            </Tag>
          </template>
          <template v-if="column.key === 'createdAt'">{{ formatTime(record.createdAt) }}</template>
          <template v-if="column.key === 'action'">
            <TableAction
              :actions="[
                {
                  label: '编辑',
                  onClick: handleEdit.bind(null, record),
                },
                {
                  label: '移除',
                  color: 'error',
                  popConfirm: {
                    title: '移除后将回收该人员的物业权限，确认移除？',
                    confirm: handleRemove.bind(null, record),
                  },
                },
              ]"
            />
          </template>
        </template>
      </BasicTable>
    </div>

    <a-modal
      :open="modalVisible"
      :title="isUpdate ? '编辑物业员工' : '新增物业员工'"
      :width="560"
      :confirm-loading="submitting"
      ok-text="保存"
      @ok="onOk"
      @cancel="modalVisible = false"
    >
      <a-form :label-col="{ span: 5 }" :wrapper-col="{ span: 18 }">
        <a-form-item label="所属小区" required>
          <a-select
            v-model:value="form.communityId"
            :options="communityOptions"
            placeholder="请选择所属小区（一人一个小区）"
            show-search
            :filter-option="filterOption"
          />
        </a-form-item>
        <a-form-item label="姓名" required>
          <a-input v-model:value="form.name" :maxlength="20" placeholder="请输入员工真实姓名" />
        </a-form-item>
        <a-form-item label="手机号" required>
          <a-input
            v-model:value="form.cellphone"
            :maxlength="11"
            placeholder="用于员工微信快捷登录认领身份"
          />
        </a-form-item>
        <a-form-item label="岗位角色" required>
          <a-select
            v-model:value="form.roleId"
            :options="roleOptions"
            placeholder="请选择物业岗位角色"
            show-search
            :filter-option="filterOption"
          />
        </a-form-item>
        <a-form-item label="状态" required>
          <a-radio-group v-model:value="form.status">
            <a-radio :value="1">在职</a-radio>
            <a-radio :value="0">停用</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="form.remark" :rows="2" :maxlength="255" placeholder="可选" />
        </a-form-item>
        <a-form-item :wrapper-col="{ offset: 5, span: 18 }">
          <div class="text-xs text-gray-500 leading-relaxed">
            <div
              >员工无需登录电脑后台，在微信小程序内使用「手机号快捷登录」即可自动认领身份并获得物业权限。</div
            >
            <div v-if="isUpdate" class="text-orange-500 mt-1">
              修改手机号将切换绑定的员工账号并转移物业权限；改为「停用」会立即回收该员工的物业权限。
            </div>
          </div>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, onMounted } from 'vue';
  import { Tag, message } from 'ant-design-vue';
  import { BasicTree } from '@/components/Tree';
  import { BasicTable, useTable, TableAction } from '@/components/Table';
  import { staffPage, savePropertyStaff, removePropertyStaff } from '@/api/Page/property/staff';
  import { availablePropertyRoles } from '@/api/Page/property';
  import { enabledCommunities } from '@/api/Page/xiaoqu';
  import { columns, searchFormSchema } from './data';

  const ALL_KEY = 'ALL';
  const treeData = ref<any[]>([{ name: '全部小区', key: ALL_KEY, children: [] }]);
  const selectedKeys = ref<string[]>([ALL_KEY]);
  const currentCommunityId = ref<string | undefined>(undefined);
  const communityOptions = ref<{ label: string; value: string }[]>([]);
  const roleOptions = ref<{ label: string; value: string }[]>([]);

  const [registerTable, { reload }] = useTable({
    title: '物业员工列表',
    api: (params) => {
      return staffPage({
        ...params,
        communityId: currentCommunityId.value || undefined,
      });
    },
    columns,
    pagination: true,
    striped: true,
    useSearchForm: true,
    formConfig: {
      labelWidth: 60,
      schemas: searchFormSchema,
      baseColProps: { xxl: 10, lg: 12, sm: 24, xs: 24 },
    },
    showTableSetting: true,
    bordered: true,
    showIndexColumn: false,
    canResize: false,
    actionColumn: {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      fixed: 'right',
      width: 130,
    },
  });

  onMounted(() => {
    loadCommunities();
    loadRoles();
  });

  function normalizeList(res: any): any[] {
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.records)) return res.records;
    if (Array.isArray(res?.list)) return res.list;
    return [];
  }

  async function loadCommunities() {
    try {
      const res = await enabledCommunities();
      const list = normalizeList(res).filter((c) => c && c.id !== undefined && c.id !== null);
      communityOptions.value = list.map((c) => ({
        label: c.name || String(c.id),
        value: String(c.id),
      }));
      treeData.value = [
        {
          name: '全部小区',
          key: ALL_KEY,
          children: list.map((c) => ({ name: c.name || String(c.id), key: String(c.id) })),
        },
      ];
    } catch (e) {
      // defHttp 已弹出错误提示，此处兜底空列表避免页面报错
      treeData.value = [{ name: '全部小区', key: ALL_KEY, children: [] }];
    }
  }

  async function loadRoles() {
    try {
      const res = await availablePropertyRoles();
      roleOptions.value = normalizeList(res)
        .filter((role) => role && role.id !== undefined && role.id !== null)
        .map((role) => ({
          label: role.name || role.roleName || role.code || String(role.id),
          value: String(role.id),
        }));
    } catch (e) {
      // 错误提示由 defHttp 统一处理
    }
  }

  function onTreeSelect(keys: (string | number)[]) {
    const strKeys = keys.map((k) => String(k));
    // 取消选中（空数组）视为「全部小区」，与 xiaoqu/shenhe 取消选中返回空列表的行为区分
    if (!strKeys.length || strKeys.includes(ALL_KEY)) {
      selectedKeys.value = [ALL_KEY];
      currentCommunityId.value = undefined;
    } else {
      selectedKeys.value = [strKeys[0]];
      currentCommunityId.value = strKeys[0];
    }
    reload();
  }

  function isOpenidBound(record: Recordable) {
    return record.openidBound === true || record.openidBound === 'true';
  }

  function formatTime(value?: string | any[]) {
    if (Array.isArray(value)) {
      const [y, M, d, h, m, s] = value;
      const p = (n: any) => String(n ?? 0).padStart(2, '0');
      return `${y}-${p(M)}-${p(d)} ${p(h)}:${p(m)}:${p(s)}`;
    }
    return value ? String(value).replace('T', ' ').substring(0, 19) : '-';
  }

  function filterOption(input: string, option: any) {
    return String(option.label || '')
      .toLowerCase()
      .includes(String(input).toLowerCase());
  }

  const modalVisible = ref(false);
  const isUpdate = ref(false);
  const submitting = ref(false);

  const form = reactive({
    id: undefined as string | undefined,
    communityId: undefined as string | undefined,
    name: '',
    cellphone: '',
    roleId: undefined as string | undefined,
    status: 1,
    remark: '',
  });

  function resetForm() {
    form.id = undefined;
    form.communityId = currentCommunityId.value || undefined;
    form.name = '';
    form.cellphone = '';
    form.roleId = undefined;
    form.status = 1;
    form.remark = '';
  }

  async function handleAdd() {
    isUpdate.value = false;
    resetForm();
    await loadRoles();
    modalVisible.value = true;
  }

  async function handleEdit(record: Recordable) {
    isUpdate.value = true;
    form.id = record.id !== undefined && record.id !== null ? String(record.id) : undefined;
    form.communityId =
      record.communityId !== undefined && record.communityId !== null
        ? String(record.communityId)
        : undefined;
    form.name = record.userName || '';
    form.cellphone = record.cellphone || '';
    form.roleId =
      record.roleId !== undefined && record.roleId !== null ? String(record.roleId) : undefined;
    form.status = Number(record.status) === 0 ? 0 : 1;
    form.remark = record.remark || '';
    await loadRoles();
    ensureCurrentRoleOption(record);
    ensureCurrentCommunityOption(record);
    modalVisible.value = true;
  }

  function ensureCurrentRoleOption(record: Recordable) {
    const currentId = form.roleId;
    if (!currentId) return;
    if (roleOptions.value.some((o) => o.value === currentId)) return;
    roleOptions.value = [
      ...roleOptions.value,
      { label: record.roleName || String(currentId), value: currentId },
    ];
  }

  function ensureCurrentCommunityOption(record: Recordable) {
    const currentId = form.communityId;
    if (!currentId) return;
    if (communityOptions.value.some((o) => o.value === currentId)) return;
    communityOptions.value = [
      ...communityOptions.value,
      { label: record.communityName || String(currentId), value: currentId },
    ];
  }

  async function handleRemove(record: Recordable) {
    try {
      await removePropertyStaff(record.id);
      message.success('已移除该员工并回收物业权限');
      reload();
    } catch (e) {
      // 错误提示由 defHttp 统一处理
    }
  }

  async function onOk() {
    if (!form.communityId) {
      message.warning('请选择所属小区');
      return;
    }
    const name = (form.name || '').trim();
    if (!name) {
      message.warning('请输入员工姓名');
      return;
    }
    if (name.length > 20) {
      message.warning('姓名不能超过20个字');
      return;
    }
    const cellphone = (form.cellphone || '').trim();
    if (!/^1[3-9]\d{9}$/.test(cellphone)) {
      message.warning('请输入正确的11位手机号');
      return;
    }
    if (!form.roleId) {
      message.warning('请选择岗位角色');
      return;
    }

    submitting.value = true;
    try {
      await savePropertyStaff({
        id: isUpdate.value ? form.id : undefined,
        communityId: form.communityId,
        name,
        cellphone,
        roleId: form.roleId,
        status: form.status,
        remark: form.remark ? form.remark.trim() : null,
      });
      message.success(isUpdate.value ? '员工信息已更新' : '建档成功，员工微信手机号登录即可生效');
      modalVisible.value = false;
      reload();
    } catch (e) {
      // 保存失败保留弹窗，错误提示由 defHttp 统一处理
    } finally {
      submitting.value = false;
    }
  }
</script>

<style lang="less" scoped>
  .staff-list {
    :deep(.ant-tree) {
      padding: 10px;
    }
    .vben-basic-table {
      padding: 0;
    }
    :deep(.ant-table-wrapper) {
      padding: 0;
    }
  }
</style>
