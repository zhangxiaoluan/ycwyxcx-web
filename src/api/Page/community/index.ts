import { defHttp } from '@/utils/http/axios';

enum Api {
  communityPage = `/community/post/page`,
  communityStatus = `/community/post/change/status`,

  // 意见反馈
  feedbackPage = `/feedback/page`,
  feedbackReply = `/feedback/reply`,
  feedbackClose = `/feedback/close`,

  // 问卷调查
  surveyPage = `/survey/page`,
  surveyDetail = `/survey/detail`,
  surveySave = `/survey/save`,
  surveyPublish = `/survey/publish`,
  surveyFinish = `/survey/finish`,
  surveyDelete = `/survey/delete`,
  surveyStatistics = `/survey/statistics`,
  surveyAnswers = `/survey/answers`,

  // 便民电话分类
  categoryAdd = `/convenient/phone/category/add`,
  categoryAll = `/convenient/phone/category/all`,
  categoryEdit = `/convenient/phone/category/update`,
  categoryDel = `/convenient/phone/category/delete/`,
  // 便民电话
  categoryHomeList = `/convenient/phone/list`,
  categoryHomeEdit = `/convenient/phone/update`,
  categoryHomeAdd = `/convenient/phone/add`,
  categoryHomeDel = `/convenient/phone/delete/`,
}

// 列表
export function communityPage(params) {
  return defHttp.get({ url: Api.communityPage, params: params }, { errorMessageMode: 'message' });
}

// 列表
export function communityStatus(params) {
  return defHttp.get({ url: Api.communityStatus, params: params }, { errorMessageMode: 'message' });
}

// 意见反馈列表
export function feedbackPage(params) {
  const { current, ...rest } = params || {};
  return defHttp.post({ url: Api.feedbackPage, params: { ...rest, page: current || 1 } }, { errorMessageMode: 'message' });
}

// 回复反馈（close=true 时同时完结；后端 @RequestParam 从查询串接收）
export function feedbackReply(params) {
  const query = `?reply=${encodeURIComponent(params.reply)}&close=${params.close ? 'true' : 'false'}`;
  return defHttp.post({ url: Api.feedbackReply + '/' + params.id + query }, { errorMessageMode: 'message' });
}

// 标记完结
export function feedbackClose(id) {
  return defHttp.post({ url: Api.feedbackClose + '/' + id }, { errorMessageMode: 'message' });
}

//  -------- 电话服务分类 -----

export function categoryAdd(params) {
  return defHttp.post({ url: Api.categoryAdd, params: params }, { errorMessageMode: 'message' });
}

export function categoryAll(params) {
  return defHttp.post({ url: Api.categoryAll, params: params }, { errorMessageMode: 'message' });
}

export function categoryEdit(params) {
  return defHttp.post({ url: Api.categoryEdit, params: params }, { errorMessageMode: 'message' });
}

export function categoryDel(id) {
  return defHttp.post({ url: Api.categoryDel + id }, { errorMessageMode: 'message' });
}

//  -------- 电话服务 -----

export function categoryHomeAdd(params) {
  return defHttp.post(
    { url: Api.categoryHomeAdd, params: params },
    { errorMessageMode: 'message' },
  );
}

export function categoryHomeList(params) {
  const { current, size, ...rest } = params || {};
  const page = current || 1;
  const pageSize = size || 20;
  return defHttp.post(
    { url: `${Api.categoryHomeList}?current=${page}&size=${pageSize}`, params: rest },
    { errorMessageMode: 'message' },
  );
}

export function categoryHomeEdit(params) {
  return defHttp.post(
    { url: Api.categoryHomeEdit, params: params },
    { errorMessageMode: 'message' },
  );
}

export function categoryHomeDel(id) {
  return defHttp.post({ url: Api.categoryHomeDel + id }, { errorMessageMode: 'message' });
}

// ============ 问卷调查 ============

// 问卷分页
export function surveyPage(params) {
  const { current, ...rest } = params || {};
  return defHttp.post({ url: Api.surveyPage, params: { ...rest, page: current || 1 } }, { errorMessageMode: 'message' });
}

// 问卷详情（含题目）
export function surveyDetail(id) {
  return defHttp.get({ url: Api.surveyDetail + '/' + id }, { errorMessageMode: 'message' });
}

// 创建/更新问卷（含题目）
export function surveySave(params) {
  return defHttp.post({ url: Api.surveySave, params: params }, { errorMessageMode: 'message' });
}

// 发布问卷
export function surveyPublish(id) {
  return defHttp.post({ url: Api.surveyPublish + '/' + id }, { errorMessageMode: 'message' });
}

// 结束问卷
export function surveyFinish(id) {
  return defHttp.post({ url: Api.surveyFinish + '/' + id }, { errorMessageMode: 'message' });
}

// 删除问卷
export function surveyDelete(id) {
  return defHttp.post({ url: Api.surveyDelete + '/' + id }, { errorMessageMode: 'message' });
}

// 问卷统计
export function surveyStatistics(id) {
  return defHttp.get({ url: Api.surveyStatistics.replace('/statistics', '') + '/' + id + '/statistics' }, { errorMessageMode: 'message' });
}

// 答卷明细分页
export function surveyAnswers(id, params) {
  return defHttp.get({ url: Api.surveyAnswers.replace('/answers', '') + '/' + id + '/answers', params: params }, { errorMessageMode: 'message' });
}
