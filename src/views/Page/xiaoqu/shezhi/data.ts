import { BasicColumn, FormSchema } from '@/components/Table';
import { enabledCommunities } from '@/api/Page/xiaoqu';

export const columns: BasicColumn[] = [
  {
    title: '适用范围',
    dataIndex: 'communityId',
    width: 140,
    customRender: ({ text }) => (text === 0 || text === '0' ? '平台默认' : `小区ID: ${text}`),
  },
  { title: '配置键', dataIndex: 'configKey' },
  { title: '配置值', dataIndex: 'configValue' },
  { title: '说明', dataIndex: 'description' },
  { title: '更新时间', dataIndex: 'updatedAt', width: 160 },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'configKey',
    label: '配置键',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true, placeholder: '配置键关键字' },
  },
];

export const formSchema: FormSchema[] = [
  {
    field: 'communityId',
    label: '适用范围',
    component: 'ApiSelect',
    required: true,
    defaultValue: 0,
    colProps: { span: 24 },
    componentProps: {
      api: async () => {
        const list = await enabledCommunities();
        return [{ id: 0, name: '平台默认（所有小区兜底）' }, ...(list || [])];
      },
      labelField: 'name',
      valueField: 'id',
      immediate: true,
      showSearch: true,
    },
    helpMessage: '选"平台默认"作为所有小区的兜底值；选具体小区则覆盖平台默认',
  },
  {
    field: 'configKey',
    label: '配置键',
    component: 'Input',
    required: true,
    colProps: { span: 24 },
    componentProps: { placeholder: '如 fee.payment_deadline_days' },
    helpMessage:
      '道闸相关键：parking_code（车场编码）、parking_entry_channel_code（入口通道，多个用逗号分隔）、parking_asid / parking_key / parking_base_url（不同车场账号不同时覆盖）',
  },
  {
    field: 'configValue',
    label: '配置值',
    component: 'Input',
    required: true,
    colProps: { span: 24 },
  },
  {
    field: 'description',
    label: '说明',
    component: 'Input',
    colProps: { span: 24 },
  },
];
