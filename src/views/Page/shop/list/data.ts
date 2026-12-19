import { BasicColumn, FormSchema } from '@/components/Table';
import { uploadApi } from '@/api/sys/upload';
import { categoryAll } from '@/api/Page/shop';
import { enabledCommunities } from '@/api/Page/xiaoqu';
import { reactive } from 'vue';

// 小区ID -> 名称映射（列表列显示用）
const communityNameMap = reactive<Record<string, string>>({});
enabledCommunities().then((list) => {
  (list || []).forEach((c) => (communityNameMap[String(c.id)] = c.name));
});

export const columns: BasicColumn[] = [
  { title: '商品名称', dataIndex: 'name', fixed: 'left' },
  { title: '商品描述', dataIndex: 'description' },
  { title: '商品图片', dataIndex: 'image' },
  { title: '商品图片集合', dataIndex: 'images' },
  { title: '所需积分', dataIndex: 'points' },
  { title: '库存数量', dataIndex: 'stock' },
  { title: '已售数量', dataIndex: 'soldCount' },
  { title: '兑换限制', dataIndex: 'exchangeLimit' },
  {
    title: '所属小区',
    dataIndex: 'communityId',
    width: 140,
    customRender: ({ text }) =>
      text ? communityNameMap[String(text)] || text : '全部小区',
  },
  { title: '状态', dataIndex: 'status' },
];

export const formSchema: FormSchema[] = [
  {
    field: 'name',
    label: '商品名称',
    component: 'Input',
    colProps: { span: 12 },
  },
  {
    field: 'categoryId',
    label: '商品分类',
    component: 'ApiSelect',
    colProps: { span: 12 },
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
    colProps: { span: 12 },
    componentProps: {
      api: enabledCommunities,
      labelField: 'name',
      valueField: 'id',
      immediate: true,
      allowClear: true,
      placeholder: '不选则对全部小区展示',
    },
    helpMessage: '不选择小区时，商品对所有小区可见；选择后仅该小区的用户可兑换',
  },
  {
    field: 'points',
    label: '所需积分',
    component: 'InputNumber',
    colProps: { span: 12 },
  },
  {
    field: 'stock',
    label: '库存数量',
    component: 'InputNumber',
    colProps: { span: 12 },
  },
  {
    field: 'soldCount',
    label: '已售数量',
    component: 'InputNumber',
    colProps: { span: 12 },
  },
  {
    field: 'exchangeLimit',
    label: '兑换限制',
    component: 'Input',
    colProps: { span: 12 },
  },
  {
    field: 'image',
    label: 'image',
    component: 'ImageUpload',
    colProps: { span: 12 },
    componentProps: {
      api: uploadApi,
    },
  },
  {
    field: 'images',
    label: 'images',
    component: 'ImageUpload',
    colProps: { span: 12 },
    componentProps: {
      api: uploadApi,
    },
  },
  {
    field: 'description',
    label: '描述',
    component: 'Input',
    colProps: { span: 24 },
  },
];
