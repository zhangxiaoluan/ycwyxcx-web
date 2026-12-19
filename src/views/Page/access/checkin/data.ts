import { BasicColumn, FormSchema } from '@/components/Table';
import { Tag } from 'ant-design-vue';
import { h } from 'vue';

const typeMap: Record<number, string> = {
  1: '上班打卡',
  2: '下班打卡',
  3: '巡查打卡',
};

export const columns: BasicColumn[] = [
  {
    title: '安保人员',
    dataIndex: 'securityUserName',
    width: 110,
    customRender: ({ text }) => text || '-',
  },
  { title: '所属小区', dataIndex: 'communityName', width: 140, customRender: ({ text }) => text || '-' },
  { title: '打卡位置', dataIndex: 'locationName', width: 140 },
  { title: '详细地址', dataIndex: 'address', ellipsis: true },
  {
    title: '打卡类型',
    dataIndex: 'checkinType',
    width: 100,
    customRender: ({ text, record }) =>
      record.checkinTypeName || typeMap[text] || text || '-',
  },
  { title: '现场照片', dataIndex: 'imageUrls', width: 150 },
  { title: '备注', dataIndex: 'remark', ellipsis: true },
  { title: '打卡时间', dataIndex: 'checkinTime', width: 160 },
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
    field: 'locationName',
    label: '打卡位置',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true, placeholder: '位置关键字' },
  },
];
