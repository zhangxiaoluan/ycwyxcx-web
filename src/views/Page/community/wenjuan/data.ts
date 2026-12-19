import { BasicColumn, FormSchema } from '@/components/Table';
import { Tag } from 'ant-design-vue';
import { h } from 'vue';

export const columns: BasicColumn[] = [
  {
    title: '状态',
    dataIndex: 'status',
    width: 85,
    customRender: ({ text }) =>
      h(
        Tag,
        { color: text === 0 ? 'default' : text === 1 ? 'green' : 'gray' },
        () => (text === 0 ? '草稿' : text === 1 ? '进行中' : '已结束'),
      ),
  },
  { title: '标题', dataIndex: 'title', fixed: 'left' },
  { title: '所属小区', dataIndex: 'communityName', width: 130, customRender: ({ text }) => text || '全部小区' },
  { title: '说明', dataIndex: 'description', ellipsis: true },
  {
    title: '匿名',
    dataIndex: 'anonymous',
    width: 70,
    customRender: ({ text }) => (text === 1 ? '匿名' : '实名'),
  },
  { title: '开始时间', dataIndex: 'startTime', width: 160 },
  { title: '结束时间', dataIndex: 'endTime', width: 160 },
  { title: '创建人', dataIndex: 'publisherName', width: 90 },
  { title: '创建时间', dataIndex: 'createdAt', width: 160 },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'status',
    label: '状态',
    component: 'Select',
    colProps: { span: 6 },
    componentProps: {
      allowClear: true,
      placeholder: '全部状态',
      options: [
        { label: '草稿', value: 0 },
        { label: '进行中', value: 1 },
        { label: '已结束', value: 2 },
      ],
    },
  },
  {
    field: 'keyword',
    label: '标题',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true, placeholder: '标题关键字' },
  },
];
