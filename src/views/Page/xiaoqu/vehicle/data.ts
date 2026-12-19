import { BasicColumn, FormSchema } from '@/components/Table';
import { h } from 'vue';
import { Tag } from 'ant-design-vue';

const REASON_MAP: Record<string, string> = {
  visit: '访客',
  decoration: '装修',
  moving: '搬家',
  delivery: '送货',
  other: '其他',
};

export const columns: BasicColumn[] = [
  { title: '所属小区', dataIndex: 'communityName', width: 130 },
  { title: '车牌号', dataIndex: 'plateNo', width: 110 },
  { title: '姓名', dataIndex: 'visitorName', width: 90 },
  {
    title: '手机号',
    dataIndex: 'visitorPhone',
    width: 160,
    customRender: ({ record }) =>
      h('span', {}, [
        record.visitorPhone,
        h(
          Tag,
          {
            color: record.phoneVerified === 1 ? 'green' : 'orange',
            style: { marginLeft: '6px' },
          },
          () => (record.phoneVerified === 1 ? '已验证' : '未验证'),
        ),
      ]),
  },
  { title: '去向', dataIndex: 'targetBuilding', width: 140 },
  {
    title: '事由',
    dataIndex: 'reason',
    width: 80,
    customRender: ({ text }) => REASON_MAP[text] || text || '-',
  },
  {
    title: '状态',
    dataIndex: 'status',
    width: 80,
    customRender: ({ text }) =>
      h(Tag, { color: text === 1 ? 'green' : 'default' }, () => (text === 1 ? '在场' : '已离场')),
  },
  { title: '登记时间', dataIndex: 'createdAt', width: 150 },
  { title: '预计离开', dataIndex: 'expectedLeaveTime', width: 150 },
  { title: '离场时间', dataIndex: 'leaveTime', width: 150 },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'plateNo',
    label: '车牌号',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true, placeholder: '支持模糊' },
  },
  {
    field: 'phone',
    label: '手机号',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true },
  },
  {
    field: 'name',
    label: '姓名',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true },
  },
  {
    field: 'building',
    label: '楼栋',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true },
  },
  {
    field: 'status',
    label: '状态',
    component: 'Select',
    colProps: { span: 6 },
    componentProps: {
      allowClear: true,
      options: [
        { label: '在场', value: 1 },
        { label: '已离场', value: 2 },
      ],
    },
  },
];
