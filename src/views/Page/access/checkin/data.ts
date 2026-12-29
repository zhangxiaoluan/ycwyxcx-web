import { BasicColumn, FormSchema } from '@/components/Table';

export const columns: BasicColumn[] = [
  {
    title: '安保人员',
    dataIndex: 'securityUserName',
    width: 130,
    customRender: ({ text }) => text || '-',
  },
  {
    title: '所属小区',
    dataIndex: 'communityName',
    width: 170,
    customRender: ({ text }) => text || '-',
  },
  {
    title: '现场照片',
    dataIndex: 'imageUrls',
    key: 'imageUrls',
    width: 120,
  },
  {
    title: '打卡时间',
    dataIndex: 'checkinTime',
    width: 180,
  },
  {
    title: '操作',
    dataIndex: 'action',
    key: 'action',
    width: 90,
  },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'securityUserName',
    label: '安保人员',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true, placeholder: '安保人员姓名' },
  },
  {
    field: 'checkinRange',
    label: '打卡时间',
    component: 'RangePicker',
    colProps: { span: 8 },
    componentProps: {
      allowClear: true,
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      placeholder: ['开始日期', '结束日期'],
    },
  },
];
