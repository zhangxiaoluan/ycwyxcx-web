import { BasicColumn, FormSchema } from '@/components/Table';
import { Tag } from 'ant-design-vue';
import { h } from 'vue';

export const columns: BasicColumn[] = [
  { title: '管理员', dataIndex: 'adminName', width: 100, customRender: ({ text, record }) => text || record.adminId || '-' },
  {
    title: '操作',
    dataIndex: 'method',
    width: 70,
    customRender: ({ text }) =>
      h(
        Tag,
        {
          color:
            text === 'POST' ? 'blue' : text === 'PUT' ? 'orange' : text === 'DELETE' ? 'red' : 'default',
        },
        () => text,
      ),
  },
  { title: '路径', dataIndex: 'uri', width: 260, ellipsis: true },
  { title: '模块', dataIndex: 'module', width: 90 },
  {
    title: '参数',
    dataIndex: 'params',
    width: 220,
    ellipsis: true,
  },
  {
    title: '结果',
    dataIndex: 'success',
    width: 70,
    customRender: ({ text, record }) =>
      h(Tag, { color: text === 1 ? 'green' : 'red' }, () => (text === 1 ? `${record.resultStatus}` : `${record.resultStatus}`)),
  },
  { title: '耗时(ms)', dataIndex: 'durationMs', width: 85 },
  { title: 'IP', dataIndex: 'ip', width: 120 },
  { title: '操作时间', dataIndex: 'createdAt', width: 160 },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'adminName',
    label: '管理员',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true, placeholder: '管理员姓名' },
  },
  {
    field: 'uri',
    label: '路径关键字',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true, placeholder: '如 repair' },
  },
  {
    field: 'module',
    label: '模块',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true, placeholder: '如 payment' },
  },
];
