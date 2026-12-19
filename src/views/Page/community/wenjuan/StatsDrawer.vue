<template>
  <BasicDrawer v-bind="$attrs" @register="registerDrawer" :title="title" width="55%">
    <div v-if="stats">
      <div class="stat-summary">
        <span>答卷总数：<b>{{ stats.answerCount }}</b> 份</span>
      </div>

      <div v-for="(q, qi) in stats.questions || []" :key="q.questionId" class="stat-question">
        <div class="q-title">{{ qi + 1 }}. {{ q.title }}（{{ typeText(q.questionType) }}，{{ q.answerCount }} 人作答）</div>

        <template v-if="q.questionType === 3">
          <div v-if="q.textAnswers && q.textAnswers.length" class="text-answers">
            <div v-for="(t, ti) in q.textAnswers" :key="ti" class="text-item">{{ t }}</div>
          </div>
          <div v-else class="empty">暂无文本回答</div>
        </template>

        <template v-else>
          <div v-for="(label, oi) in q.options || []" :key="oi" class="option-stat">
            <div class="option-label">
              <span>{{ label }}</span>
              <span class="option-count">{{ q.optionCounts?.[String(oi)] || 0 }} 票（{{ percent(q, oi) }}%）</span>
            </div>
            <div class="bar-bg">
              <div class="bar-fill" :style="{ width: percent(q, oi) + '%' }"></div>
            </div>
          </div>
        </template>
      </div>

      <!-- 答卷明细 -->
      <a-divider />
      <div class="answer-detail-section">
        <div class="section-title">答卷明细（{{ answerTotal }} 份）</div>
        <a-spin :spinning="answerLoading">
          <div v-if="answerRecords.length">
            <div v-for="row in answerRecords" :key="row.id" class="answer-row">
              <div class="answer-head">
                <span class="answer-user">{{ row.userName }}<span v-if="row.userPhone">（{{ row.userPhone }}）</span></span>
                <span class="answer-time">{{ row.createdAt }}</span>
              </div>
              <div v-for="(a, ai) in row.answers" :key="ai" class="answer-item">
                <span class="answer-q">{{ ai + 1 }}. {{ a.questionTitle }}：</span>
                <span class="answer-v">{{ a.answer || '未作答' }}</span>
              </div>
            </div>
            <div class="answer-pager">
              <a-pagination
                v-model:current="answerPage"
                :total="answerTotal"
                :page-size="answerSize"
                size="small"
                @change="loadAnswers"
              />
            </div>
          </div>
          <div v-else class="empty">暂无答卷明细</div>
        </a-spin>
      </div>
    </div>
  </BasicDrawer>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import { BasicDrawer, useDrawerInner } from '@/components/Drawer';
  import { surveyStatistics, surveyAnswers } from '@/api/Page/community';

  defineEmits(['register']);
  const stats = ref<Recordable | null>(null);
  const title = ref('问卷统计');

  const answerRecords = ref<Recordable[]>([]);
  const answerLoading = ref(false);
  const answerPage = ref(1);
  const answerSize = 10;
  const answerTotal = ref(0);
  let currentSurveyId = '';

  const [registerDrawer] = useDrawerInner(async (data) => {
    stats.value = null;
    answerRecords.value = [];
    answerPage.value = 1;
    answerTotal.value = 0;
    currentSurveyId = data.record?.id;
    title.value = `统计：${data.record?.title || ''}`;
    try {
      stats.value = await surveyStatistics(currentSurveyId);
    } catch (e) {
      stats.value = null;
    }
    await loadAnswers(1);
  });

  async function loadAnswers(page: number) {
    if (!currentSurveyId) return;
    answerPage.value = page;
    answerLoading.value = true;
    try {
      const res = await surveyAnswers(currentSurveyId, { current: page, size: answerSize });
      answerRecords.value = res?.records || [];
      answerTotal.value = Number(res?.total || 0);
    } catch (e) {
      answerRecords.value = [];
      answerTotal.value = 0;
    } finally {
      answerLoading.value = false;
    }
  }

  function typeText(t: number) {
    return t === 1 ? '单选' : t === 2 ? '多选' : '填空';
  }

  function percent(q: Recordable, optionIndex: number) {
    const total = q.answerCount || 0;
    if (!total) return 0;
    const count = q.optionCounts?.[String(optionIndex)] || 0;
    return Math.round((count / total) * 1000) / 10;
  }
</script>

<style scoped lang="less">
  .stat-summary {
    margin-bottom: 16px;
    font-size: 14px;
  }

  .stat-question {
    margin-bottom: 20px;

    .q-title {
      font-weight: 600;
      margin-bottom: 8px;
    }

    .option-stat {
      margin-bottom: 8px;

      .option-label {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        margin-bottom: 2px;

        .option-count {
          color: #888;
        }
      }

      .bar-bg {
        height: 10px;
        background: #f0f0f0;
        border-radius: 5px;
        overflow: hidden;

        .bar-fill {
          height: 100%;
          background: #3b5598;
          border-radius: 5px;
          transition: width 0.3s;
        }
      }
    }

    .text-answers {
      max-height: 240px;
      overflow-y: auto;
      background: #fafafa;
      border-radius: 6px;
      padding: 8px;

      .text-item {
        padding: 4px 0;
        border-bottom: 1px dashed #eee;
        font-size: 13px;
      }
    }

    .empty {
      color: #999;
      font-size: 13px;
    }
  }

  .answer-detail-section {
    .section-title {
      font-weight: 600;
      margin-bottom: 10px;
    }

    .answer-row {
      padding: 10px 12px;
      border: 1px solid #f0f0f0;
      border-radius: 6px;
      margin-bottom: 8px;

      .answer-head {
        display: flex;
        justify-content: space-between;
        margin-bottom: 6px;

        .answer-user {
          font-weight: 500;
          color: #333;
        }

        .answer-time {
          color: #999;
          font-size: 12px;
        }
      }

      .answer-item {
        font-size: 13px;
        line-height: 1.6;
        word-break: break-all;

        .answer-q {
          color: #666;
        }

        .answer-v {
          color: #333;
        }
      }
    }

    .answer-pager {
      display: flex;
      justify-content: flex-end;
      margin-top: 10px;
    }
  }
</style>
