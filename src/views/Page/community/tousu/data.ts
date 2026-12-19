import { BasicColumn, FormSchema } from '@/components/Table';
import { Tag } from 'ant-design-vue';
import { h } from 'vue';

const typeMap: Record<string, string> = {
  property: '物业服务',
  maintenance: '设施维修',
  environment: '环境卫生',
  security: '安全管理',
  complaint: '投诉建议',
  other: '其他',
};

const urgencyMap: Record<string, { text: string; color: string }> = {
  normal: { text: '一般', color: 'default' },
  important: { text: '重要', color: 'orange' },
  urgent: { text: '紧急', color: 'red' },
};

export const columns: BasicColumn[] = [
  {
    title: '状态',
    dataIndex: 'status',
    width: 90,
    customRender: ({ text }) =>
      h(
        Tag,
        { color: text === 0 ? 'orange' : text === 1 ? 'blue' : 'green' },
        () => (text === 0 ? '待处理' : text === 1 ? '已回复' : '已完结'),
      ),
  },
  {
    title: '类型',
    dataIndex: 'type',
    width: 90,
    customRender: ({ text }) => typeMap[text] || text || '-',
  },
  { title: '标题', dataIndex: 'title', fixed: 'left' },
  { title: '内容', dataIndex: 'content', ellipsis: true },
  {
    title: '紧急度',
    dataIndex: 'urgency',
    width: 80,
    customRender: ({ text }) => {
      const item = urgencyMap[text] || urgencyMap.normal;
      return h(Tag, { color: item.color }, () => item.text);
    },
  },
  { title: '提交人', dataIndex: 'userName', width: 90 },
  { title: '联系电话', dataIndex: 'userPhone', width: 120 },
  { title: '回复内容', dataIndex: 'reply', ellipsis: true },
  { title: '提交时间', dataIndex: 'createdAt', width: 160 },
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
        { label: '待处理', value: 0 },
        { label: '已回复', value: 1 },
        { label: '已完结', value: 2 },
      ],
    },
  },
  {
    field: 'keyword',
    label: '关键字',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true, placeholder: '标题/内容/提交人' },
  },
];

export const replyFormSchema: FormSchema[] = [
  {
    field: 'reply',
    label: '回复内容',
    component: 'InputTextArea',
    required: true,
    colProps: { span: 24 },
    componentProps: { rows: 4, maxlength: 500, showCount: true, placeholder: '回复给业主的内容' },
  },
  {
    field: 'close',
    label: '同时完结',
    component: 'Switch',
    defaultValue: false,
    colProps: { span: 24 },
    componentProps: { checkedValue: true, unCheckedValue: false },
    helpMessage: '开启后该反馈标记为已完结',
  },
];
