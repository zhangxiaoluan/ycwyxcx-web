import { BasicColumn, FormSchema } from '@/components/Table';
import { categoryAll } from '@/api/Page/community';
import { enabledCommunities } from '@/api/Page/xiaoqu';
import { reactive } from 'vue';

// 小区ID -> 名称映射（列表列显示用）
const communityNameMap = reactive<Record<string, string>>({});
enabledCommunities().then((list) => {
  (list || []).forEach((c) => (communityNameMap[String(c.id)] = c.name));
});

export const columns: BasicColumn[] = [
  { title: '名称', dataIndex: 'name' },
  { title: '电话', dataIndex: 'phone' },
  { title: '地址', dataIndex: 'address' },
  {
    title: '所属小区',
    dataIndex: 'communityId',
    width: 140,
    customRender: ({ text }) =>
      text ? communityNameMap[String(text)] || text : '全部小区',
  },
];

export const formSchema: FormSchema[] = [
  {
    field: 'name',
    label: '名称',
    component: 'Input',
    required: true,
    colProps: { span: 24 },
  },
  {
    field: 'categoryId',
    label: '分类',
    component: 'ApiSelect',
    required: true,
    colProps: { span: 24 },
    componentProps: {
      api: categoryAll,
      // resultField: 'result',
      labelField: 'name',
      showSearch: true,
      valueField: 'id',
    },
  },
  {
    field: 'communityId',
    label: '所属小区',
    component: 'ApiSelect',
    required: false,
    colProps: { span: 24 },
    componentProps: {
      api: enabledCommunities,
      labelField: 'name',
      valueField: 'id',
      immediate: true,
      allowClear: true,
      placeholder: '不选则对全部小区展示',
    },
    helpMessage: '不选择小区时，所有小区可见；选择后仅该小区的用户可见',
  },
  {
    field: 'phone',
    label: '电话',
    component: 'Input',
    required: true,
    colProps: { span: 24 },
  },
  {
    field: 'address',
    label: '地址',
    component: 'Input',
    colProps: { span: 24 },
  },
  {
    field: 'description',
    label: '描述',
    component: 'Input',
    colProps: { span: 24 },
  },
];
