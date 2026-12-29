import { defHttp } from '@/utils/http/axios';

enum Api {
  xiaoquPage = `/property/community/list`,
  xiaoquAdd = `/property/community/add`,
  xiaoquEdit = `/property/community/update`,
  xiaoquDel = `/property/community/delete`,

  // 漏洞管理
  buildingPage = `/property/building/community`,
  buildingAdd = `/property/building/add`,
  buildingEdit = `/property/building/update`,
  buildingDel = `/property/building/delete`,

  // 房间管理
  buildingHouseList = `/property/room/building`,
  buildingHouseAdd = `/property/room/add`,
  buildingHouseEdit = `/property/room/update`,
  buildingHouseDel = `/property/room/delete`,

  // 审核
  bindingList = `/property/binding/all`,
  bindingAudit = `/property/binding/audit`,
  bindingUnbind = `/property/binding/unbind`,

  // 人员管理
  communityUserPage = `/property/community-user/page`,

  // 家庭成员管理
  familyMemberPage = `/property/family-member/page`,

  // 启用中的小区（下拉数据源）
  enabledCommunities = `/property/community/enabled`,

  // 小区级业务配置
  communityConfigList = `/property/community-config/list`,
  communityConfigSave = `/property/community-config/save`,
  communityConfigDel = `/property/community-config/delete`,

  // 房屋全景（小区卡片 + 楼栋卡片 + 房间网格）
  houseGridCommunities = `/property/house-grid/community-cards`,
  houseGridBuildings = `/property/house-grid/building`,
  houseGridRooms = `/property/house-grid/room`,

  // 临时车辆登记
  vehiclePage = `/property/vehicle/page`,
  vehicleLeave = `/property/vehicle/leave`,
}

// 列表
export function xiaoquPage(params) {
  return defHttp.post({ url: Api.xiaoquPage, params: params }, { errorMessageMode: 'message' });
}

// 戏赠
export function xiaoquAdd(params) {
  return defHttp.post({ url: Api.xiaoquAdd, params: params }, { errorMessageMode: 'message' });
}

// 戏赠
export function xiaoquEdit(params) {
  return defHttp.post({ url: Api.xiaoquEdit, params: params }, { errorMessageMode: 'message' });
}

// 戏赠
export function xiaoquDel(id) {
  return defHttp.post({ url: Api.xiaoquDel + '/' + id }, { errorMessageMode: 'message' });
}

export function buildingPage(id) {
  return defHttp.get({ url: Api.buildingPage + '/' + id }, { errorMessageMode: 'message' });
}

export function buildingAdd(params) {
  return defHttp.post({ url: Api.buildingAdd, params: params }, { errorMessageMode: 'message' });
}

export function buildingEdit(params) {
  return defHttp.post({ url: Api.buildingEdit, params: params }, { errorMessageMode: 'message' });
}

export function buildingDel(id) {
  return defHttp.post({ url: Api.buildingDel + '/' + id }, { errorMessageMode: 'message' });
}

export function buildingHouseList(id) {
  return defHttp.get({ url: Api.buildingHouseList + '/' + id }, { errorMessageMode: 'message' });
}

export function buildingHouseAdd(params) {
  return defHttp.post(
    { url: Api.buildingHouseAdd, params: params },
    { errorMessageMode: 'message' },
  );
}

export function buildingHouseEdit(params) {
  return defHttp.post(
    { url: Api.buildingHouseEdit, params: params },
    { errorMessageMode: 'message' },
  );
}

export function buildingHouseDel(id) {
  return defHttp.post({ url: Api.buildingHouseDel + '/' + id }, { errorMessageMode: 'message' });
}

export function bindingList(params) {
  return defHttp.post({ url: Api.bindingList, params: params }, { errorMessageMode: 'message' });
}

export function bindingAudit(params) {
  return defHttp.post({ url: Api.bindingAudit, params: params }, { errorMessageMode: 'message' });
}

export function bindingUnbind(params) {
  // 后端 remark 用 @RequestParam 接收，只能从 URL 查询参数传，放请求体里收不到
  const query = params.remark ? `?remark=${encodeURIComponent(params.remark)}` : '';
  return defHttp.post(
    { url: Api.bindingUnbind + '/' + params.bindingId + query, params },
    { errorMessageMode: 'message' },
  );
}

export function communityUserPage(params) {
  const { current, ...rest } = params || {};
  return defHttp.post(
    { url: Api.communityUserPage, params: { ...rest, page: current || 1 } },
    { errorMessageMode: 'message' },
  );
}

export function familyMemberPage(params) {
  const { current, ...rest } = params || {};
  return defHttp.post(
    { url: Api.familyMemberPage, params: { ...rest, page: current || 1 } },
    { errorMessageMode: 'message' },
  );
}

// 启用中的小区列表（用于下拉选择）
export function enabledCommunities() {
  return defHttp.get({ url: Api.enabledCommunities }, { errorMessageMode: 'message' });
}

// 小区配置列表
export function communityConfigList(params) {
  return defHttp.post(
    { url: Api.communityConfigList, params: params },
    { errorMessageMode: 'message' },
  );
}

// 保存小区配置（community_id + config_key 存在即更新）
export function communityConfigSave(params) {
  return defHttp.post(
    { url: Api.communityConfigSave, params: params },
    { errorMessageMode: 'message' },
  );
}

// 删除小区配置
export function communityConfigDel(id) {
  return defHttp.post({ url: Api.communityConfigDel + '/' + id }, { errorMessageMode: 'message' });
}

// 房屋全景：小区卡片（按真实楼栋/房间实时统计栋数、户数、已入住）
export function houseGridCommunities(orgId?: string | number) {
  const suffix = orgId !== undefined && orgId !== null && orgId !== '' ? '/' + orgId : '';
  return defHttp.get({ url: Api.houseGridCommunities + suffix }, { errorMessageMode: 'message' });
}

// 房屋全景：楼栋卡片（含户数与入住统计）
export function houseGridBuildings(communityId) {
  return defHttp.get(
    { url: Api.houseGridBuildings + '/' + communityId },
    { errorMessageMode: 'message' },
  );
}

// 房屋全景：房间网格（含绑定住户）
export function houseGridRooms(buildingId) {
  return defHttp.get(
    { url: Api.houseGridRooms + '/' + buildingId },
    { errorMessageMode: 'message' },
  );
}

// 临时车辆登记分页
export function vehiclePage(params) {
  const { current, ...rest } = params || {};
  return defHttp.post(
    { url: Api.vehiclePage, params: { ...rest, page: current || 1 } },
    { errorMessageMode: 'message' },
  );
}

// 临时车辆标记离场
export function vehicleLeave(id) {
  return defHttp.post({ url: Api.vehicleLeave + '/' + id }, { errorMessageMode: 'message' });
}

// 小区车辆登记二维码（返回 data:image/png;base64,...）
export function vehicleQrcode(communityId) {
  return defHttp.get(
    { url: '/property/vehicle/qrcode', params: { communityId } },
    { errorMessageMode: 'message' },
  );
}
