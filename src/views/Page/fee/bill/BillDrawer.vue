<template>
  <BasicDrawer
    v-bind="$attrs"
    @register="registerDrawer"
    showFooter
    :title="getTitle"
    width="40%"
    @ok="handleSubmit"
  >
    <a-alert
      v-if="diagMsg"
      :message="diagMsg"
      type="error"
      show-icon
      style="margin-bottom: 12px"
    />
    <a-form :label-col="{ style: { width: '110px' } }">
      <a-form-item label="楼栋" required>
        <a-select
          v-model:value="selBuildingId"
          :options="buildingOptions"
          show-search
          option-filter-prop="label"
          placeholder="请选择楼栋"
          @change="onBuildingChange"
        />
      </a-form-item>
      <a-form-item label="房号" required>
        <a-select
          v-model:value="selRoomId"
          :options="roomOptions"
          show-search
          option-filter-prop="label"
          :placeholder="roomOptions.length ? '请选择房号' : '请先选择楼栋'"
          @change="onRoomChange"
        />
      </a-form-item>
    </a-form>

    <BasicForm @register="registerForm" />
  </BasicDrawer>
</template>
<script lang="ts">
  import { defineComponent, ref, computed, unref } from 'vue';
  import { message } from 'ant-design-vue';
  import { BasicForm, useForm } from '@/components/Form/index';
  import { formSchema } from './data';
  import { BasicDrawer, useDrawerInner } from '@/components/Drawer';
  import {
    addFeeBill,
    updateFeeBill,
    buildingByCommunity,
    roomsByBuilding,
    communityByOrg,
  } from '@/api/fee/bill';

  export default defineComponent({
    name: 'FeeBillDrawer',
    components: { BasicDrawer, BasicForm },
    emits: ['success', 'register'],
    setup(_, { emit }) {
      const isUpdate = ref(true);
      const recordId = ref<string>();
      const communityId = ref<string>();

      // 楼栋/房号级联选择
      const selBuildingId = ref<string>();
      const selRoomId = ref<string>();
      const buildingOptions = ref<{ label: string; value: string }[]>([]);
      const roomOptions = ref<{ label: string; value: string }[]>([]);
      const rooms = ref<any[]>([]);
      // 诊断信息：任何一步失败直接显示在抽屉顶部
      const diagMsg = ref('');

      const [registerForm, { resetFields, setFieldsValue, validate }] = useForm({
        labelWidth: 110,
        schemas: formSchema,
        showActionButtonGroup: false,
        baseColProps: { span: 24 },
      });

      const [registerDrawer, { setDrawerProps, closeDrawer }] = useDrawerInner(async (data) => {
        try {
          diagMsg.value = '';
          await resetFields();
          setDrawerProps({ confirmLoading: false });
          isUpdate.value = !!data?.isUpdate;
          communityId.value = data?.communityId;
          selBuildingId.value = undefined;
          selRoomId.value = undefined;
          roomOptions.value = [];
          buildingOptions.value = [];

          // 前端传的是左侧组织树节点ID（组织≠小区ID），先解析成真实小区ID再加载楼栋
          if (unref(communityId)) {
            // by-org 接口返回单个小区对象（不是数组）
            const community = (await communityByOrg(unref(communityId)!)) || null;
            if (!community || !community.id) {
              diagMsg.value = '步骤1失败：该组织节点下没有关联的小区';
              return;
            }
            const buildings = (await buildingByCommunity(community.id)) || [];
            if (!buildings.length) {
              diagMsg.value = '步骤2失败：该小区下没有楼栋档案';
              return;
            }
            buildingOptions.value = (buildings || []).map((b) => ({
              label: b.name,
              value: String(b.id),
            }));
          }

          if (unref(isUpdate)) {
            recordId.value = data.record.id;
            await setFieldsValue(data.record);
            if (data.record.buildingId) {
              selBuildingId.value = String(data.record.buildingId);
              await loadRooms(data.record.buildingId);
              if (data.record.roomId) {
                selRoomId.value = String(data.record.roomId);
              }
            }
          }
        } catch (e: any) {
          diagMsg.value = '加载失败：' + (e && e.message ? e.message : String(e));
        }
      });

      const getTitle = computed(() => (!unref(isUpdate) ? '新增应收账单' : '编辑应收账单'));

      async function loadRooms(buildingId: string) {
        const list = (await roomsByBuilding(buildingId)) || [];
        rooms.value = list || [];
        roomOptions.value = (list || []).map((r: any) => ({
          label: `${r.unit ? r.unit + '·' : ''}${r.roomNumber}（${r.ownerName || '未登记'}）`,
          value: String(r.id),
        }));
      }

      async function onBuildingChange(buildingId: string) {
        try {
          selRoomId.value = undefined;
          roomOptions.value = [];
          if (buildingId) {
            await loadRooms(buildingId);
          }
        } catch (e: any) {
          diagMsg.value = '加载房号失败：' + (e && e.message ? e.message : String(e));
        }
      }

      function onRoomChange(roomId: string) {
        const room = rooms.value.find((r) => String(r.id) === String(roomId));
        if (room && room.ownerName) {
          setFieldsValue({ ownerName: room.ownerName });
        }
      }

      async function handleSubmit() {
        const values = await validate();
        if (!unref(selBuildingId) || !unref(selRoomId)) {
          message.warning('请选择楼栋和房号');
          return;
        }
        const room = rooms.value.find((r) => String(r.id) === String(unref(selRoomId)));
        if (!room) {
          message.warning('请重新选择楼栋和房号');
          return;
        }
        values.roomNumber = room.roomNumber;

        setDrawerProps({ confirmLoading: true });
        try {
          if (unref(isUpdate)) {
            await updateFeeBill({ id: unref(recordId)!, ...values });
            message.success('修改成功');
          } else {
            await addFeeBill({ communityId: unref(communityId), ...values });
            message.success('添加成功');
          }
          closeDrawer();
          emit('success');
        } finally {
          setDrawerProps({ confirmLoading: false });
        }
      }

      return {
        registerDrawer,
        registerForm,
        getTitle,
        handleSubmit,
        selBuildingId,
        selRoomId,
        buildingOptions,
        roomOptions,
        diagMsg,
        onBuildingChange,
        onRoomChange,
      };
    },
  });
</script>
