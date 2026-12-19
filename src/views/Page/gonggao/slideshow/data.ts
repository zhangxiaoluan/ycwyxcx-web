import { BasicColumn, FormSchema } from '@/components/Table';
import { Tinymce } from '@/components/Tinymce';
import { h } from 'vue';
import { uploadApi } from '@/api/sys/upload';
import { enabledCommunities } from '@/api/Page/xiaoqu';

export const columns: BasicColumn[] = [
  { title: '文章标题', dataIndex: 'title', fixed: 'left' },
  { title: '轮播图', dataIndex: 'coverImage' },
  {
    title: '所属小区',
    dataIndex: 'communityName',
    width: 140,
    customRender: ({ text }) => text || '全部小区',
  },
  {
    title: '状态',
    dataIndex: 'status',
  },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'title',
    label: '标题',
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      allowClear: true,
      placeholder: '请输入标题关键字',
    },
  },
];

export const formSchema: FormSchema[] = [
  {
    field: 'title',
    label: '文章标题',
    component: 'Input',
    colProps: { span: 24 },
  },
  {
    field: 'coverImage',
    label: '轮播图',
    component: 'ImageUpload',
    colProps: { span: 24 },
    componentProps: {
      api: uploadApi,
    },
  },
  {
    field: 'sortOrder',
    label: '排序',
    component: 'InputNumber',
    colProps: { span: 24 },
  },
  {
    field: 'author',
    label: '作者',
    component: 'Input',
    colProps: { span: 24 },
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
    helpMessage: '不选择小区时，内容对所有小区可见；选择后仅该小区的用户可见',
  },
  {
    field: 'viewCount',
    label: '浏览次数',
    component: 'InputNumber',
    colProps: { span: 24 },
  },
  {
    field: 'content',
    component: 'Input',
    label: '文章内容',
    defaultValue: '',
    colProps: { span: 24 },
    render: ({ model, field }) => {
      return h(Tinymce, {
        value: model[field],
        onChange: (value: string) => {
          model[field] = value;
        },
      });
    },
  },
  {
    field: 'summary',
    label: '摘要',
    component: 'Input',
    colProps: { span: 24 },
  },
];
