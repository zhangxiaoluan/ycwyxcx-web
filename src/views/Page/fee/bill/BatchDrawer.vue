<template>
  <BasicDrawer
    v-bind="$attrs"
    @register="registerDrawer"
    :showFooter="false"
    title="批量生成物业费账单"
    width="60%"
  >
    <a-form :label-col="{ style: { width: '110px' } }">
      <a-form-item label="楼栋" helpMessage="不选楼栋则生成该小区全部楼栋">
        <a-select
          v-model:value="selBuildingId"
          :options="buildingOptions"
          allow-clear
          show-search
          option-filter-prop="label"
          placeholder="全部楼栋"
        />
      </a-form-item>
      <a-form-item label="费用类型" required>
        <a-select
          v-model:value="feeType"
          :options="[
            { label: '物业费', value: '物业费' },
            { label: '停车费', value: '停车费' },
          ]"
          placeholder="请选择费用类型"
        />
      </a-form-item>
      <a-form-item label="单价(元/㎡·月)" required helpMessage="按月生成独立账单：每月金额 = 面积 × 单价（保留两位小数）。如 74.72㎡ × 0.8 = 每月 59.78 元，业主在手机端可按月缴费">
        <a-input-number v-model:value="unitPrice" :min="0.001" :precision="3" style="width: 100%" placeholder="如 0.8" />
      </a-form-item>
      <a-form-item label="计费周期" required>
        <a-range-picker
          v-model:value="period"
          picker="month"
          format="YYYY-MM"
          value-format="YYYY-MM"
          style="width: 100%"
        />
      </a-form-item>
      <a-form-item :wrapper-col="{ offset: 110 }" style="margin-bottom: 8px">
        <a-button type="primary" :loading="previewLoading" @click="handlePreview">生成预览</a-button>
      </a-form-item>
    </a-form>

    <a-alert
      v-if="items.length"
      :message="`共 ${items.length} 间房：将生成 ${genMonthSum} 张按月独立账单（可生成 ${generatable} 间房，整间跳过 ${items.length - generatable} 间），金额合计 ${totalAmount} 元`"
      type="info"
      show-icon
      style="margin-bottom: 12px"
    />
    <a-alert
      v-if="items.length"
      message="每个生成月份各产生一条独立账单，手机端可按月缴费；已有账单（含已缴费）的月份会自动跳过不重复生成。"
      type="warning"
      show-icon
      style="margin-bottom: 12px"
    />

    <a-table
      v-if="items.length"
      :columns="previewColumns"
      :data-source="items"
      :pagination="false"
      size="small"
      row-key="roomId"
      bordered
    />

    <div v-if="items.length" style="margin-top: 16px; text-align: right">
      <a-button type="primary" :loading="generating" :disabled="generatable === 0" @click="handleGenerate">
        确认生成（共 {{ genMonthSum }} 张月账单）
      </a-button>
    </div>
  </BasicDrawer>
</template>

<script lang="ts" setup>
  import { ref, unref } from 'vue';
  import { message } from 'ant-design-vue';
  import { BasicDrawer, useDrawerInner } from '@/components/Drawer';
  import {
    buildingByCommunity,
    batchPreview,
    batchGenerate,
    communityByOrg,
  } from '@/api/fee/bill';

  const emit = defineEmits(['success', 'register']);

  const communityId = ref<string>();
  const selBuildingId = ref<string>();
  const buildingOptions = ref<{ label: string; value: string }[]>([]);
  const feeType = ref<string>('物业费');
  const unitPrice = ref<number>(0.8);
  const period = ref<[string, string]>();
  const previewLoading = ref(false);
  const generating = ref(false);
  const items = ref<any[]>([]);
  const generatable = ref(0);
  const genMonthSum = ref(0);
  const totalAmount = ref('0.00');

  const previewColumns = [
    { title: '楼栋', dataIndex: 'buildingName', width: 90 },
    { title: '单元', dataIndex: 'unit', width: 80 },
    { title: '房号', dataIndex: 'roomNumber', width: 90 },
    { title: '业主', dataIndex: 'ownerName', width: 90 },
    { title: '面积(㎡)', dataIndex: 'area', width: 80 },
    {
      title: '每月金额(元)',
      dataIndex: 'monthlyAmount',
      width: 105,
      customRender: ({ text, record }) =>
        record.skipReason === '面积缺失' || !text ? '-' : Number(text).toFixed(2),
    },
    { title: '生成月数', dataIndex: 'months', width: 80 },
    {
      title: '生成合计(元)',
      dataIndex: 'amount',
      width: 105,
      customRender: ({ text }) => Number(text || 0).toFixed(2),
    },
    {
      title: '说明',
      dataIndex: 'skipReason',
      customRender: ({ record }) =>
        record.skipReason || record.skipDetail || `将生成 ${record.months} 张月账单`,
    },
  ];

  const [registerDrawer, { closeDrawer }] = useDrawerInner(async (data) => {
    communityId.value = data?.communityId;
    selBuildingId.value = undefined;
    buildingOptions.value = [];
    feeType.value = '物业费';
    items.value = [];
    generatable.value = 0;
    genMonthSum.value = 0;
    totalAmount.value = '0.00';

    if (unref(communityId)) {
      let community: any = null;
      try {
        community = await communityByOrg(unref(communityId)!);
      } catch (e) {
        community = null;
      }
      if (!community || !community.id) {
        message.warning('该组织节点下没有关联的小区');
        return;
      }
      const buildings = (await buildingByCommunity(community.id)) || [];
      buildingOptions.value = (buildings || []).map((b) => ({
        label: b.name,
        value: String(b.id),
      }));
    }
  });

  function buildParams() {
    if (!period.value || period.value.length !== 2) {
      message.warning('请选择计费周期');
      return null;
    }
    return {
      communityId: unref(communityId),
      buildingId: selBuildingId.value || undefined,
      feeType: feeType.value,
      unitPrice: unitPrice.value,
      startMonth: period.value[0],
      endMonth: period.value[1],
    };
  }

  async function handlePreview() {
    const params = buildParams();
    if (!params) return;
    previewLoading.value = true;
    try {
      const list = (await batchPreview(params)) || [];
      items.value = list;
      const gen = list.filter((i) => !i.skipReason);
      generatable.value = gen.length;
      genMonthSum.value = gen.reduce((acc, i) => acc + Number(i.months || 0), 0);
      const sum = gen.reduce((acc, i) => acc + Number(i.amount || 0), 0);
      totalAmount.value = sum.toFixed(2);
      if (!list.length) {
        message.warning('该范围内没有房间档案');
      }
    } finally {
      previewLoading.value = false;
    }
  }

  async function handleGenerate() {
    const params = buildParams();
    if (!params) return;
    generating.value = true;
    try {
      const result = await batchGenerate(params);
      message.success(
        `批量生成完成：生成 ${result.createdCount} 张月账单，${result.skippedCount} 间房未生成，金额合计 ${result.totalAmount} 元`,
        6,
      );
      items.value = [];
      generatable.value = 0;
      closeDrawer();
      emit('success');
    } finally {
      generating.value = false;
    }
  }
</script>
