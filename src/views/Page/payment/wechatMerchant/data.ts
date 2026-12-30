import { BasicColumn, FormSchema } from '@/components/Table';
import { Tag } from 'ant-design-vue';
import { h } from 'vue';

export const columns: BasicColumn[] = [
  { title: '商户名称', dataIndex: 'merchantName', width: 180 },
  { title: '商户号 mchid', dataIndex: 'mchid', width: 130 },
  {
    title: '验签模式',
    dataIndex: 'wechatPayPublicKeyId',
    width: 120,
    customRender: ({ value }) =>
      value
        ? h(Tag, { color: 'green' }, () => '微信支付公钥')
        : h(Tag, { color: 'orange' }, () => '平台证书'),
  },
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
    field: 'wechatPayPublicKeyId',
    label: '微信支付公钥ID',
    component: 'Input',
    helpMessage: 'PUB_KEY_ID_ 开头。新商户号微信只发微信支付公钥、不发平台证书，需填写此项启用公钥模式；老商户有平台证书可留空',
  },
  {
    field: 'wechatPayPublicKey',
    label: '微信支付公钥',
    component: 'InputTextArea',
    componentProps: { rows: 5, placeholder: '-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----' },
    helpMessage: '商户平台 → API安全 → 微信支付公钥。与公钥ID成对填写；支付回调、查单与分账响应均使用它验签',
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
    helpMessage: '开启前请先在物业商户平台开通「分账」，并在「分账 → 分账接收方管理」中手动添加平台商户号（类型选：商户号）',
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
    helpMessage:
      '平台佣金 = 每笔缴费金额 × 此比例（填小数）。例：0.1 即 10% → 缴 1 元平台分 0.10 元、物业得 0.90 元；0.02 即 2% → 缴 1 元平台分 0.02 元。佣金不足 0.01 元的订单不分账、全额归物业；未分账部分自动解冻归物业商户号',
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
