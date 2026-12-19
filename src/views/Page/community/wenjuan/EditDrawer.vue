<template>
  <BasicDrawer
    v-bind="$attrs"
    @register="registerDrawer"
    showFooter
    :title="getTitle"
    width="60%"
    @ok="handleSubmit"
  >
    <BasicForm @register="registerForm" />

    <!-- 题目编辑器 -->
    <div class="question-editor">
      <div class="editor-title">题目（{{ questions.length }} 题）</div>

      <div v-for="(q, qi) in questions" :key="qi" class="question-card">
        <div class="question-head">
          <span class="q-index">第 {{ qi + 1 }} 题</span>
          <span class="q-actions">
            <a-button size="small" :disabled="qi === 0" @click="moveQuestion(qi, -1)">上移</a-button>
            <a-button size="small" :disabled="qi === questions.length - 1" @click="moveQuestion(qi, 1)">下移</a-button>
            <a-button size="small" danger @click="removeQuestion(qi)">删除</a-button>
          </span>
        </div>

        <div class="q-row">
          <a-input v-model:value="q.title" placeholder="题目标题，如：您对物业服务的整体满意度？" />
        </div>

        <div class="q-row" style="display: flex; gap: 8px">
          <a-select
            v-model:value="q.questionType"
            style="width: 130px"
            :options="typeOptions"
            @change="(val) => onQuestionTypeChange(q, val)"
          />
          <a-switch
            v-model:checked="q.required"
            :checked-value="1"
            :un-checked-value="0"
            checked-children="必答"
            un-checked-children="选答"
          />
        </div>

        <template v-if="q.questionType === 1 || q.questionType === 2">
          <div v-for="(opt, oi) in q.options" :key="oi" class="q-row option-row">
            <a-input v-model:value="q.options[oi]" :placeholder="'选项 ' + (oi + 1)" />
            <a-button size="small" danger :disabled="q.options.length <= 2" @click="q.options.splice(oi, 1)">
              删
            </a-button>
          </div>
          <a-button size="small" type="dashed" block @click="q.options.push('')">+ 添加选项</a-button>
        </template>
      </div>

      <a-button type="dashed" block @click="addQuestion">+ 添加题目</a-button>
    </div>
  </BasicDrawer>
</template>

<script lang="ts" setup>
  import { ref, computed, unref } from 'vue';
  import { message } from 'ant-design-vue';
  import { BasicForm, useForm } from '@/components/Form';
  import { BasicDrawer, useDrawerInner } from '@/components/Drawer';
  import { surveySave, surveyDetail } from '@/api/Page/community';
  import { enabledCommunities } from '@/api/Page/xiaoqu';

  const emit = defineEmits(['success', 'register']);

  const isUpdate = ref(false);
  const surveyId = ref<string | null>(null);

  interface QuestionModel {
    title: string;
    questionType: number;
    required: number;
    options: string[];
  }

  const typeOptions = [
    { label: '单选题', value: 1 },
    { label: '多选题', value: 2 },
    { label: '文本填空', value: 3 },
  ];

  const questions = ref<QuestionModel[]>([]);

  const [registerForm, { resetFields, setFieldsValue, validate, getFieldsValue }] = useForm({
    labelWidth: 90,
    schemas: [
      {
        field: 'title',
        label: '问卷标题',
        component: 'Input',
        required: true,
        colProps: { span: 24 },
        componentProps: { maxlength: 150 },
      },
      {
        field: 'description',
        label: '问卷说明',
        component: 'InputTextArea',
        colProps: { span: 24 },
        componentProps: { rows: 2, maxlength: 500, placeholder: '展示在小程序答题页顶部' },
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
          placeholder: '不选则全部小区',
        },
        helpMessage: '不选小区时所有用户可见；选择后仅该小区用户可见',
      },
      {
        field: 'anonymous',
        label: '匿名问卷',
        component: 'Switch',
        defaultValue: 0,
        colProps: { span: 12 },
        componentProps: { checkedValue: 1, unCheckedValue: 0 },
        helpMessage: '开启后统计与明细不展示答题人姓名',
      },
      {
        field: 'startTime',
        label: '开始时间',
        component: 'DatePicker',
        colProps: { span: 12 },
        componentProps: {
          showTime: true,
          format: 'YYYY-MM-DD HH:mm:ss',
          valueFormat: 'YYYY-MM-DD HH:mm:ss',
          placeholder: '留空则发布后立即开始',
          style: 'width: 100%',
        },
      },
      {
        field: 'endTime',
        label: '结束时间',
        component: 'DatePicker',
        colProps: { span: 12 },
        componentProps: {
          showTime: true,
          format: 'YYYY-MM-DD HH:mm:ss',
          valueFormat: 'YYYY-MM-DD HH:mm:ss',
          placeholder: '留空则不限结束时间',
          style: 'width: 100%',
        },
      },
    ],
    showActionButtonGroup: false,
    baseColProps: { span: 24 },
  });

  const [registerDrawer, { setDrawerProps, closeDrawer }] = useDrawerInner(async (data) => {
    await resetFields();
    surveyId.value = null;
    questions.value = [];
    setDrawerProps({ confirmLoading: false });

    isUpdate.value = !!data?.isUpdate;

    if (unref(isUpdate)) {
      const record = data.record;
      surveyId.value = record.id;
      await setFieldsValue({
        title: record.title,
        description: record.description,
        communityId: record.communityId ? String(record.communityId) : undefined,
        anonymous: record.anonymous,
        startTime: record.startTime,
        endTime: record.endTime,
      });
      // 拉题目
      try {
        const detail = await surveyDetail(record.id);
        // 防止慢请求返回时用户已切换到新建或其他问卷，导致题目串数据
        if (!unref(isUpdate) || surveyId.value !== record.id) return;
        (detail?.questions || []).forEach((q: Recordable) => {
          questions.value.push({
            title: q.title,
            questionType: q.questionType,
            required: q.required,
            options: (q.options || []).map((o: string) => o),
          });
        });
      } catch (e) {
        message.warning('拉取题目失败');
      }
    } else if (data?.defaultCommunityId) {
      await setFieldsValue({ communityId: String(data.defaultCommunityId) });
    }
  });

  const getTitle = computed(() => (!unref(isUpdate) ? '新建问卷' : '编辑问卷'));

  function addQuestion() {
    questions.value.push({ title: '', questionType: 1, required: 1, options: ['', ''] });
  }

  function onQuestionTypeChange(q: QuestionModel, val: number) {
    if ((val === 1 || val === 2) && q.options.length === 0) {
      q.options = ['', ''];
    }
  }

  function removeQuestion(index: number) {
    questions.value.splice(index, 1);
  }

  function moveQuestion(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= questions.value.length) return;
    const list = questions.value;
    [list[index], list[target]] = [list[target], list[index]];
  }

  async function handleSubmit() {
    // 校验题目
    if (!questions.value.length) {
      message.warning('至少添加一道题目');
      return;
    }
    for (let i = 0; i < questions.value.length; i++) {
      const q = questions.value[i];
      if (!q.title.trim()) {
        message.warning(`第 ${i + 1} 题标题不能为空`);
        return;
      }
      if (q.questionType === 1 || q.questionType === 2) {
        const valid = q.options.filter((o) => o && o.trim());
        if (valid.length < 2) {
          message.warning(`第 ${i + 1} 题至少需要两个非空选项`);
          return;
        }
      }
    }

    try {
      const values = await validate();
      if (values.startTime && values.endTime && values.endTime < values.startTime) {
        message.warning('结束时间不能早于开始时间');
        return;
      }
      setDrawerProps({ confirmLoading: true });
      await surveySave({
        ...(surveyId.value ? { id: surveyId.value } : {}),
        ...values,
        communityId: values.communityId || null,
        questions: questions.value.map((q, idx) => ({
          title: q.title.trim(),
          questionType: q.questionType,
          required: q.required,
          options: q.questionType === 3 ? [] : q.options.filter((o) => o && o.trim()),
          sortOrder: idx + 1,
        })),
      });
      closeDrawer();
      emit('success');
      message.success('保存成功（草稿），发布后用户可见');
    } catch (e) {
      console.warn('保存失败');
    } finally {
      setDrawerProps({ confirmLoading: false });
    }
  }
</script>

<style scoped lang="less">
  .question-editor {
    margin-top: 16px;

    .editor-title {
      font-weight: 600;
      margin-bottom: 8px;
    }

    .question-card {
      border: 1px solid #f0f0f0;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 12px;

      .question-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;

        .q-index {
          font-weight: 600;
        }
        .q-actions {
          display: flex;
          gap: 4px;
        }
      }

      .q-row {
        margin-bottom: 8px;
      }

      .option-row {
        display: flex;
        gap: 8px;
      }
    }
  }
</style>
