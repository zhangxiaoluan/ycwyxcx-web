import { BasicColumn, FormSchema } from '@/components/Table';
import { Tag } from 'ant-design-vue';
import { h } from 'vue';

export const columns: BasicColumn[] = [
  { title: '商户名称', dataIndex: 'merchantName', width: 180 },
  { title: '商户号 mchid', dataIndex: 'mchid', width: 130 },
  { title: 'AppID', dataIndex: 'appid', width: 180 },
  {
    title: '启用分账',
    dataIndex: 'profitSharing',
    width: 90,
    customRender: ({ value }) =>
      Number(value) === 1
        ? h(Tag, { color: 'blue' }, () => '是')
        : h(Tag, { color: 'default' }, () => '否'),
  },
  { title: '平台主商户号', dataIndex: 'platformMchid', width: 130 },
  {
    title: '分账比例',
    dataIndex: 'splitRate',
    width: 100,
    customRender: ({ value }) => `${(Number(value || 0) * 100).toFixed(2)}%`,
  },
  {
    title: '状态',
    dataIndex: 'status',
    width: 80,
    customRender: ({ value }) =>
      Number(value) === 1
        ? h(Tag, { color: 'green' }, () => '启用')
        : h(Tag, { color: 'red' }, () => '停用'),
  },
  { title: '备注', dataIndex: 'remark', ellipsis: true },
];

export const searchFormSchema: FormSchema[] = [
  { field: 'merchantName', label: '商户名称', component: 'Input' },
  { field: 'mchid', label: '商户号', component: 'Input' },
];

export const formSchema: FormSchema[] = [
  {
    field: 'merchantName',
    label: '商户名称',
    component: 'Input',
    required: true,
    helpMessage: '例如：XX物业服务有限公司',
  },
  {
    field: 'mchid',
    label: '物业商户号',
    component: 'Input',
    required: true,
    helpMessage: '实际收款主体商户号（mchid）',
  },
  {
    field: 'appid',
    label: '关联小程序AppID',
    component: 'Input',
    helpMessage: '留空则使用后台配置的小程序 AppID；需在商户平台完成 AppID 关联',
  },
  {
    field: 'serialNo',
    label: '商户证书序列号',
    component: 'Input',
    required: true,
    helpMessage: '商户平台 -> API安全 -> 商户API证书序列号',
  },
  {
    field: 'privateKeyPath',
    label: '私钥文件路径',
    component: 'Input',
    required: true,
    helpMessage: '服务器上 apiclient_key.pem 的绝对路径，例如 /data/cert/apiclient_key.pem',
  },
  {
    field: 'apiKeyV3',
    label: 'APIv3密钥',
    component: 'InputPassword',
    helpMessage: '32位 APIv3 密钥；编辑时留空表示不修改原密钥',
  },
  {
    field: 'profitSharing',
    label: '启用佣金分账',
    component: 'RadioButtonGroup',
    defaultValue: 0,
    componentProps: {
      options: [
        { label: '不分账', value: 0 },
        { label: '分账给平台', value: 1 },
      ],
    },
    helpMessage: '开启后需在物业商户平台开通「分账」功能，平台主商户号会自动绑定为接收方',
  },
  {
    field: 'platformMchid',
    label: '平台主商户号',
    component: 'Input',
    helpMessage: '分账接收方商户号（平台主商户号），开启分账时必填',
  },
  {
    field: 'splitRate',
    label: '平台分账比例',
    component: 'InputNumber',
    defaultValue: 0,
    componentProps: { min: 0, max: 0.3, step: 0.005, precision: 4, style: { width: '100%' } },
    helpMessage: '小数形式，如 0.01 表示抽成 1%。剩余资金自动解冻归物业商户号',
  },
  {
    field: 'status',
    label: '状态',
    component: 'RadioButtonGroup',
    defaultValue: 1,
    componentProps: {
      options: [
        { label: '启用', value: 1 },
        { label: '停用', value: 0 },
      ],
    },
  },
  {
    field: 'remark',
    label: '备注',
    component: 'InputTextArea',
    componentProps: { rows: 3 },
  },
];
