import { BasicColumn, FormSchema } from '@/components/Table';
import { Tag } from 'ant-design-vue';
import { h } from 'vue';

const STATUS_MAP: Record<number, { text: string; color: string }> = {
  0: { text: '待缴', color: 'orange' },
  1: { text: '已缴', color: 'green' },
  2: { text: '已作废', color: 'default' },
};

export const columns: BasicColumn[] = [
  { title: '房号', dataIndex: 'roomNumber', fixed: 'left', width: 120 },
  { title: '业主', dataIndex: 'ownerName', width: 100 },
  { title: '费用类型', dataIndex: 'feeType', width: 100 },
  { title: '起始月份', dataIndex: 'startMonth', width: 100 },
  { title: '截止月份', dataIndex: 'endMonth', width: 100 },
  { title: '应收金额(元)', dataIndex: 'amount', width: 110 },
  {
    title: '状态',
    dataIndex: 'status',
    width: 90,
    customRender: ({ value }) => {
      const item = STATUS_MAP[Number(value)] || { text: String(value ?? ''), color: 'default' };
      return h(Tag, { color: item.color }, () => item.text);
    },
  },
  { title: '缴费方式', dataIndex: 'paymentMethod', width: 100 },
  { title: '支付时间', dataIndex: 'payTime', width: 170 },
  { title: '支付单号', dataIndex: 'orderNo', width: 210 },
  {
    title: '分账状态',
    dataIndex: 'splitStatus',
    width: 110,
    customRender: ({ record }) => {
      if (!record.platformAmount || Number(record.platformAmount) <= 0) {
        return '不分账';
      }
      const s = Number(record.splitStatus ?? 0);
      if (s === 1) return h(Tag, { color: 'green' }, () => '分账成功');
      if (s === 2) return h(Tag, { color: 'red' }, () => '分账失败');
      return h(Tag, { color: 'blue' }, () => '待分账');
    },
  },
  { title: '备注', dataIndex: 'remark', ellipsis: true },
];

export const searchFormSchema: FormSchema[] = [
  { field: 'roomNumber', label: '房号', component: 'Input' },
  { field: 'ownerName', label: '业主姓名', component: 'Input' },
  {
    field: 'feeType',
    label: '费用类型',
    component: 'Select',
    componentProps: {
      allowClear: true,
      options: [
        { label: '物业费', value: '物业费' },
        { label: '停车费', value: '停车费' },
        { label: '水费', value: '水费' },
        { label: '电费', value: '电费' },
        { label: '燃气费', value: '燃气费' },
        { label: '其他', value: '其他' },
      ],
    },
  },
  {
    field: 'status',
    label: '账单状态',
    component: 'Select',
    componentProps: {
      allowClear: true,
      options: [
        { label: '待缴', value: 0 },
        { label: '已缴', value: 1 },
        { label: '已作废', value: 2 },
      ],
    },
  },
];

export const formSchema: FormSchema[] = [
  {
    field: 'roomNumber',
    label: '房号',
    component: 'Input',
    required: true,
    colProps: { span: 24 },
    helpMessage: '需与房间档案中的房号完全一致，保存时自动匹配房间ID和业主',
  },
  {
    field: 'ownerName',
    label: '业主姓名',
    component: 'Input',
    colProps: { span: 24 },
    helpMessage: '留空则自动取房间档案中的业主姓名',
  },
  {
    field: 'feeType',
    label: '费用类型',
    component: 'Select',
    required: true,
    colProps: { span: 24 },
    componentProps: {
      options: [
        { label: '物业费', value: '物业费' },
        { label: '停车费', value: '停车费' },
        { label: '水费', value: '水费' },
        { label: '电费', value: '电费' },
        { label: '燃气费', value: '燃气费' },
        { label: '其他', value: '其他' },
      ],
    },
  },
  {
    field: 'startMonth',
    label: '起始月份',
    component: 'DatePicker',
    colProps: { span: 12 },
    componentProps: {
      picker: 'month',
      format: 'YYYY-MM',
      valueFormat: 'YYYY-MM',
      style: { width: '100%' },
    },
  },
  {
    field: 'endMonth',
    label: '截止月份',
    component: 'DatePicker',
    colProps: { span: 12 },
    componentProps: {
      picker: 'month',
      format: 'YYYY-MM',
      valueFormat: 'YYYY-MM',
      style: { width: '100%' },
    },
  },
  {
    field: 'amount',
    label: '应收金额(元)',
    component: 'InputNumber',
    required: true,
    colProps: { span: 24 },
    componentProps: { min: 0.01, precision: 2, style: { width: '100%' } },
  },
  {
    field: 'remark',
    label: '备注',
    component: 'InputTextArea',
    colProps: { span: 24 },
    componentProps: { rows: 3 },
  },
];
