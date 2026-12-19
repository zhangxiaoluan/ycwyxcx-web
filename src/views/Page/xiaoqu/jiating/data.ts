import { BasicColumn, FormSchema } from '@/components/Table';
import { h } from 'vue';

// 与后端 AppFamilyMemberController 的关系映射保持一致
const relationMap: Record<number, string> = {
  1: '业主',
  2: '配偶',
  3: '子女',
  4: '父母',
  5: '兄弟姐妹',
  6: '租客',
  7: '其他',
};

export const columns: BasicColumn[] = [
  {
    title: '成员头像',
    dataIndex: 'avatar',
    width: 60,
    customRender: ({ record }) => {
      if (record.avatar) {
        return h('img', {
          src: record.avatar,
          style: { width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' },
        });
      }
      return h('div', {
        style: {
          width: '36px', height: '36px', borderRadius: '50%',
          background: '#e8e8e8', display: 'flex', alignItems: 'center',
          justifyContent: 'center', color: '#999', fontSize: '14px',
        },
      }, (record.name || '?').substring(0, 1));
    },
  },
  {
    title: '成员姓名',
    dataIndex: 'name',
  },
  {
    title: '关系',
    dataIndex: 'relationType',
    width: 90,
    customRender: ({ text }) => relationMap[text] || text || '-',
  },
  {
    title: '成员手机号',
    dataIndex: 'phone',
    customRender: ({ text }) => text || '-',
  },
  {
    title: '所属业主',
    dataIndex: 'ownerName',
    customRender: ({ record }) => {
      if (!record.ownerName) return '-';
      return record.ownerCellphone
        ? `${record.ownerName}（${record.ownerCellphone}）`
        : record.ownerName;
    },
  },
  {
    title: '关联小区',
    dataIndex: 'communityName',
    customRender: ({ text }) => text || '未绑定',
  },
  {
    title: '楼栋',
    dataIndex: 'buildingName',
    customRender: ({ text }) => text || '-',
  },
  {
    title: '房间号',
    dataIndex: 'roomNumber',
    customRender: ({ text }) => text || '-',
  },
  {
    title: '添加时间',
    dataIndex: 'createdAt',
    width: 160,
  },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'name',
    label: '成员姓名',
    component: 'Input',
    colProps: { span: 6 },
  },
  {
    field: 'phone',
    label: '成员手机号',
    component: 'Input',
    colProps: { span: 6 },
  },
  {
    field: 'ownerKeyword',
    label: '业主姓名/手机号',
    component: 'Input',
    colProps: { span: 6 },
  },
];
