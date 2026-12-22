import { BasicColumn, FormSchema } from '@/components/Table';

export const columns: BasicColumn[] = [
  {
    title: '用户昵称',
    dataIndex: 'realName',
  },
  {
    title: '小区名称',
    dataIndex: 'communityName',
  },
  {
    title: '楼栋',
    dataIndex: 'buildingName',
  },
  {
    title: '房间号',
    dataIndex: 'roomNumber',
  },
  {
    title: '电话',
    dataIndex: 'phone',
    customRender: ({ text }) =>
      text && String(text).length === 11 ? `${String(text).slice(0, 3)}****${String(text).slice(7)}` : text,
  },
  {
    title: '状态',
    dataIndex: 'status',
  },
];

export const formSchema: FormSchema[] = [
  {
    field: 'status',
    label: '审核结果',
    component: 'RadioGroup',
    defaultValue: '2',
    componentProps: {
      options: [
        { label: '通过', value: '2' },
        { label: '拒绝', value: '3' },
      ],
    },
    colProps: { span: 24 },
  },
  {
    field: 'auditRemark',
    label: '审核备注',
    component: 'InputTextArea',
    componentProps: { placeholder: '拒绝时请填写拒绝原因' },
    colProps: { span: 24 },
  },
  {
    field: 'remark',
    label: '备注',
    component: 'InputTextArea',
    colProps: { span: 24 },
  },
];
