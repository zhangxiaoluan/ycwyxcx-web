import { BasicColumn, FormSchema } from '@/components/Table';

export const columns: BasicColumn[] = [
  { title: '姓名', dataIndex: 'userName', width: 110 },
  {
    title: '手机号',
    dataIndex: 'cellphone',
    width: 140,
    customRender: ({ text }) =>
      text && String(text).length === 11
        ? `${String(text).slice(0, 3)}****${String(text).slice(7)}`
        : text,
  },
  { title: '所属小区', dataIndex: 'communityName', width: 150, ellipsis: true },
  { title: '岗位角色', dataIndex: 'roleName', width: 130, ellipsis: true },
  { title: '微信状态', dataIndex: 'openidBound', key: 'openidBound', width: 110 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '建档时间', dataIndex: 'createdAt', key: 'createdAt', width: 170 },
  { title: '备注', dataIndex: 'remark', ellipsis: true },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'keyword',
    label: '关键字',
    component: 'Input',
    componentProps: {
      placeholder: '姓名或手机号',
    },
  },
  {
    field: 'status',
    label: '状态',
    component: 'Select',
    componentProps: {
      placeholder: '全部',
      options: [
        { label: '在职', value: 1 },
        { label: '停用', value: 0 },
      ],
    },
  },
];
