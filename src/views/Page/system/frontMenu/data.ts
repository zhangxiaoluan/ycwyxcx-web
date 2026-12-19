import { BasicColumn, FormSchema } from '@/components/Table';
import { h } from 'vue';
import { Switch } from 'ant-design-vue';
import Icon from '@/components/Icon/Icon.vue';
import { frontMenuStatus } from '@/api/Page/system';

/** uview 图标名 -> 后台可渲染的 ant-design 图标（仅用于列表展示） */
const UVIEW_ICON_MAP: Record<string, string> = {
  'lock-open': 'ant-design:unlock-outlined',
  pushpin: 'ant-design:pushpin-outlined',
  bell: 'ant-design:bell-outlined',
  home: 'ant-design:home-outlined',
  'home-fill': 'ant-design:home-filled',
  grid: 'ant-design:appstore-outlined',
  list: 'ant-design:unordered-list-outlined',
  'shopping-cart': 'ant-design:shopping-cart-outlined',
  car: 'ant-design:car-outlined',
  'edit-pen': 'ant-design:edit-outlined',
  account: 'ant-design:user-outlined',
  'account-fill': 'ant-design:team-outlined',
  'man-add': 'ant-design:user-add-outlined',
  star: 'ant-design:star-outlined',
  'star-fill': 'ant-design:star-filled',
  'checkmark-circle': 'ant-design:check-circle-outlined',
  setting: 'ant-design:setting-outlined',
  map: 'ant-design:environment-outlined',
  'map-fill': 'ant-design:environment-filled',
  calendar: 'ant-design:calendar-outlined',
  camera: 'ant-design:camera-outlined',
  photo: 'ant-design:picture-outlined',
  wallet: 'ant-design:wallet-outlined',
  gift: 'ant-design:gift-outlined',
  scan: 'ant-design:scan-outlined',
  phone: 'ant-design:phone-outlined',
  'kefu-ermai': 'ant-design:customer-service-outlined',
  order: 'ant-design:profile-outlined',
  coupon: 'ant-design:tags-outlined',
  msg: 'ant-design:message-outlined',
  chat: 'ant-design:comment-outlined',
  lock: 'ant-design:lock-outlined',
  keys: 'ant-design:key-outlined',
  'qr-code': 'ant-design:qrcode-outlined',
  location: 'ant-design:aim-outlined',
  heart: 'ant-design:heart-outlined',
  'heart-fill': 'ant-design:heart-filled',
  eye: 'ant-design:eye-outlined',
};

function renderIcon(text: string) {
  if (!text) return '-';
  // 图片 URL：直接显示缩略图（模板遗留数据为 MinIO 图片地址）
  if (/^https?:\/\//i.test(text)) {
    return h('img', {
      src: text,
      style: { width: '28px', height: '28px', borderRadius: '4px', objectFit: 'cover' },
    });
  }
  // uview 图标名：映射为后台图标渲染
  const mapped = UVIEW_ICON_MAP[text];
  if (mapped) {
    return h(Icon, { icon: mapped, size: 22 });
  }
  return text;
}

export const columns: BasicColumn[] = [
  { title: '名称', dataIndex: 'name', width: 130 },
  { title: '标题', dataIndex: 'title', width: 130 },
  { title: '类型', dataIndex: 'type', width: 80 },
  { title: '图标', dataIndex: 'icon', width: 140, customRender: ({ text }) => renderIcon(text) },
  { title: '页面路径', dataIndex: 'url' },
  { title: '模块', dataIndex: 'module', width: 90 },
  { title: '样式', dataIndex: 'style', width: 110 },
  {
    title: '显示',
    dataIndex: 'status',
    width: 90,
    customRender: ({ record }) => {
      // 历史数据无 status 视为显示
      if (!Reflect.has(record, 'pendingStatus')) {
        record.pendingStatus = false;
      }
      return h(Switch, {
        checked: Number(record.status ?? 1) === 1,
        checkedChildren: '显示',
        unCheckedChildren: '隐藏',
        loading: record.pendingStatus,
        onChange(checked: boolean) {
          record.pendingStatus = true;
          frontMenuStatus({ id: record.id, status: checked ? 1 : 0 })
            .then(() => {
              record.status = checked ? 1 : 0;
            })
            .catch(() => {
              // 失败保持原状态
            })
            .finally(() => {
              record.pendingStatus = false;
            });
        },
      });
    },
  },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'name',
    label: '名称',
    component: 'Input',
    colProps: { span: 6 },
    componentProps: { allowClear: true, placeholder: '菜单名称' },
  },
];

/** 小程序内置 uview 图标（供「系统图标」模式选择） */
export const UVIEW_ICON_OPTIONS: Array<{ label: string; value: string }> = [
  { label: '开门 lock-open', value: 'lock-open' },
  { label: '报修 pushpin', value: 'pushpin' },
  { label: '公告 bell', value: 'bell' },
  { label: '首页 home', value: 'home' },
  { label: '宫格 grid', value: 'grid' },
  { label: '列表 list', value: 'list' },
  { label: '购物车 shopping-cart', value: 'shopping-cart' },
  { label: '汽车 car', value: 'car' },
  { label: '编辑 edit-pen', value: 'edit-pen' },
  { label: '用户 account', value: 'account' },
  { label: '用户(填充) account-fill', value: 'account-fill' },
  { label: '添加成员 man-add', value: 'man-add' },
  { label: '星星 star', value: 'star' },
  { label: '星星(填充) star-fill', value: 'star-fill' },
  { label: '对勾圈 checkmark-circle', value: 'checkmark-circle' },
  { label: '设置 setting', value: 'setting' },
  { label: '地图 map', value: 'map' },
  { label: '地图(填充) map-fill', value: 'map-fill' },
  { label: '日历 calendar', value: 'calendar' },
  { label: '相机 camera', value: 'camera' },
  { label: '照片 photo', value: 'photo' },
  { label: '钱包 wallet', value: 'wallet' },
  { label: '礼物 gift', value: 'gift' },
  { label: '扫码 scan', value: 'scan' },
  { label: '电话 phone', value: 'phone' },
  { label: '客服 kefu-ermai', value: 'kefu-ermai' },
  { label: '订单 order', value: 'order' },
  { label: '优惠券 coupon', value: 'coupon' },
  { label: '消息 msg', value: 'msg' },
  { label: '聊天 chat', value: 'chat' },
  { label: '锁 lock', value: 'lock' },
  { label: '钥匙 keys', value: 'keys' },
  { label: '二维码 qr-code', value: 'qr-code' },
  { label: '定位 location', value: 'location' },
  { label: '心 heart', value: 'heart' },
  { label: '心(填充) heart-fill', value: 'heart-fill' },
  { label: '眼睛 eye', value: 'eye' },
];

export const formSchema: FormSchema[] = [
  {
    field: 'name',
    label: '名称',
    component: 'Input',
    required: true,
    colProps: { span: 12 },
    componentProps: { placeholder: '英文标识，如 access' },
  },
  {
    field: 'title',
    label: '标题',
    component: 'Input',
    required: true,
    colProps: { span: 12 },
    componentProps: { placeholder: '显示名称，如 开门' },
  },
  {
    field: 'url',
    label: '页面路径',
    component: 'Input',
    required: true,
    colProps: { span: 24 },
    helpMessage: '唯一生效字段：小程序按此路径匹配，控制对应入口的显示/隐藏',
    componentProps: { placeholder: '如 /subpackages/repair/list（须与页面路径完全一致）' },
  },
  {
    field: 'module',
    label: '所在模块',
    component: 'Select',
    defaultValue: 'home',
    colProps: { span: 12 },
    helpMessage: '备注分类，小程序不读取',
    componentProps: {
      options: [
        { label: '首页宫格', value: 'home' },
        { label: '我的页', value: 'my' },
      ],
    },
  },
  {
    field: 'type',
    label: '类型',
    component: 'Select',
    defaultValue: 'grid',
    colProps: { span: 12 },
    helpMessage: '备注分类，小程序不读取',
    componentProps: {
      options: [
        { label: '宫格', value: 'grid' },
        { label: '列表', value: 'list' },
      ],
    },
  },
  {
    field: 'icon',
    label: '图标',
    slot: 'iconField',
    colProps: { span: 24 },
    helpMessage: '可选小程序内置图标，或上传自定义图片',
  },
  {
    field: 'style',
    label: '样式',
    component: 'Input',
    colProps: { span: 12 },
    helpMessage: '备注用（首页卡片配色类名），小程序不读取',
    componentProps: { placeholder: '如 repair / notice / access' },
  },
];
