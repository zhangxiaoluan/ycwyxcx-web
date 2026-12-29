import { defHttp } from '@/utils/http/axios';

enum Api {
  page = `/property/staff/page`,
  save = `/property/staff/save`,
  remove = `/property/staff/remove`,
}

// 物业员工分页（current/size，支持 communityId / status / keyword）
export function staffPage(params) {
  return defHttp.post({ url: Api.page, params }, { errorMessageMode: 'message' });
}

// 新增或编辑物业员工档案（后端按手机号认领/创建用户并下发权限）
export function savePropertyStaff(params) {
  return defHttp.post({ url: Api.save, params }, { errorMessageMode: 'message' });
}

// 移除物业员工档案并回收物业岗位与前台菜单角色
export function removePropertyStaff(id: string | number) {
  return defHttp.post({ url: `${Api.remove}/${id}` }, { errorMessageMode: 'message' });
}
