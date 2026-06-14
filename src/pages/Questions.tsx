import { useState, useMemo, useEffect } from 'react';
import { Shuffle, Filter, Heart, BookOpen, Plus, X } from 'lucide-react';
import Layout from '@/components/Layout';
import QuestionCard from '@/components/QuestionCard';
import { useStore } from '@/store/useStore';
import { getQuestionsByCategory, getRandomQuestion } from '@/data/questions';
import { categoryLabels, categoryColors, type QuestionCategory } from '@/types';
import { cn } from '@/lib/utils';

const categories: (QuestionCategory | 'all')[] = [
  'all',
  'childhood',
  'work',
  'marriage',
  'migration',
  'festival',
  'life',
  'other',
];

const categoryNames: Record<string, string> = {
  all: '全部',
  ...categoryLabels,
};

interface CustomQuestionForm {
  category: QuestionCategory;
  content: string;
  hint: string;
}

const emptyForm: CustomQuestionForm = {
  category: 'other',
  content: '',
  hint: '',
};

export default function Questions() {
  const {
    currentCategory,
    setCategory,
    answers,
    addAnswer,
    toggleFavorite,
    customQuestions,
    addCustomQuestion,
    updateCustomQuestion,
    deleteCustomQuestion,
  } = useStore();

  const [showFavorites, setShowFavorites] = useState(false);
  const [randomQuestion, setRandomQuestion] = useState<null | {
    id: string;
    visible: boolean;
  }>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CustomQuestionForm>(emptyForm);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    const original = document.body.style.overflow;
    if (showModal || deleteConfirmId) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = original || '';
    }
    return () => {
      document.body.style.overflow = original || '';
    };
  }, [showModal, deleteConfirmId]);

  const questions = useMemo(() => {
    return getQuestionsByCategory(currentCategory as QuestionCategory | 'all');
  }, [currentCategory, customQuestions]);

  const answerMap = useMemo(() => {
    const map = new Map<string, typeof answers[0]>();
    answers.forEach((a) => map.set(a.questionId, a));
    return map;
  }, [answers]);

  const displayQuestions = useMemo(() => {
    if (showFavorites) {
      return questions.filter((q) => {
        const a = answerMap.get(q.id);
        return a?.favorite;
      });
    }
    return questions;
  }, [questions, showFavorites, answerMap]);

  const handleRandomQuestion = () => {
    const category = currentCategory === 'all' ? undefined : (currentCategory as QuestionCategory);
    const q = getRandomQuestion(category);
    setRandomQuestion({ id: q.id, visible: true });
  };

  const handleSaveAnswer = (questionId: string, questionContent: string, content: string, favorite: boolean, year?: string) => {
    const existing = answerMap.get(questionId);
    if (existing) {
      useStore.getState().updateAnswer(existing.id, { content, favorite, year });
    } else {
      addAnswer({ questionId, questionContent, content, favorite, year });
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (id: string) => {
    const q = customQuestions.find((q) => q.id === id);
    if (!q) return;
    setEditingId(id);
    setForm({
      category: q.category,
      content: q.content,
      hint: q.hint || '',
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!form.content.trim()) return;
    if (editingId) {
      updateCustomQuestion(editingId, {
        category: form.category,
        content: form.content.trim(),
        hint: form.hint.trim() || undefined,
      });
    } else {
      addCustomQuestion({
        category: form.category,
        content: form.content.trim(),
        hint: form.hint.trim() || undefined,
      });
    }
    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleDelete = (id: string) => {
    deleteCustomQuestion(id);
    setDeleteConfirmId(null);
  };

  return (
    <Layout title="回忆题库">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-brown-900 mb-3">
            回忆题库
          </h1>
          <p className="text-brown-500">
            选择一个主题，或随机抽取一个问题，开始今天的故事采集
          </p>
        </div>

        <div className="flex flex-wrap gap-3 justify-center mb-6">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
                currentCategory === cat
                  ? 'bg-brown-600 text-white shadow-md'
                  : 'bg-white text-brown-600 border border-brown-200 hover:bg-brown-50'
              )}
            >
              {categoryNames[cat]}
            </button>
          ))}
        </div>

        <div className="flex justify-center gap-3 mb-10">
          <button
            onClick={handleRandomQuestion}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-rust-500 to-rust-600 text-white rounded-xl font-medium shadow-md hover:shadow-lg hover:from-rust-600 hover:to-rust-700 transition-all"
          >
            <Shuffle className="w-4 h-4" />
            随机抽一题
          </button>
          <button
            onClick={() => setShowFavorites(!showFavorites)}
            className={cn(
              'inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium border transition-all',
              showFavorites
                ? 'bg-rust-50 text-rust-600 border-rust-200'
                : 'bg-white text-brown-600 border-brown-200 hover:bg-brown-50'
            )}
          >
            <Heart className={cn('w-4 h-4', showFavorites && 'fill-rust-500')} />
            我的收藏
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-xl font-medium shadow-md hover:shadow-lg hover:from-teal-600 hover:to-teal-700 transition-all"
          >
            <Plus className="w-4 h-4" />
            创建题目
          </button>
        </div>

        {randomQuestion?.visible && (
          <div className="max-w-md mx-auto mb-10">
            <div className="relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-amber-400 text-white text-xs font-medium rounded-full z-10">
                ✨ 今日推荐
              </div>
              {(() => {
                const q = questions.find((q) => q.id === randomQuestion.id) || questions[0];
                return (
                  <QuestionCard
                    question={q}
                    existingAnswer={answerMap.get(randomQuestion.id)}
                    onSaveAnswer={(content, favorite, year) => {
                      handleSaveAnswer(q.id, q.content, content, favorite, year);
                    }}
                    onToggleFavorite={() => {
                      const a = answerMap.get(randomQuestion.id);
                      if (a) toggleFavorite(a.id);
                    }}
                    onEdit={q.isCustom ? () => openEditModal(q.id) : undefined}
                    onDelete={q.isCustom ? () => setDeleteConfirmId(q.id) : undefined}
                  />
                );
              })()}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 mb-6">
          <Filter className="w-5 h-5 text-brown-400" />
          <span className="text-brown-500">
            共 <span className="font-semibold text-brown-700">{displayQuestions.length}</span>{' '}
            个问题
          </span>
        </div>

        {displayQuestions.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-brown-200 mx-auto mb-4" />
            <p className="text-brown-400">
              {showFavorites ? '还没有收藏的问题' : '该分类下暂无问题'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayQuestions.map((question, index) => (
              <div
                key={question.id}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <QuestionCard
                  question={question}
                  existingAnswer={answerMap.get(question.id)}
                  onSaveAnswer={(content, favorite, year) =>
                    handleSaveAnswer(question.id, question.content, content, favorite, year)
                  }
                  onToggleFavorite={() => {
                    const a = answerMap.get(question.id);
                    if (a) toggleFavorite(a.id);
                  }}
                  onEdit={question.isCustom ? () => openEditModal(question.id) : undefined}
                  onDelete={question.isCustom ? () => setDeleteConfirmId(question.id) : undefined}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 relative">
            <button
              onClick={() => {
                setShowModal(false);
                setEditingId(null);
              }}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-brown-50 text-brown-400 hover:text-brown-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-serif text-xl font-bold text-brown-800 mb-6">
              {editingId ? '编辑自定义题目' : '创建自定义题目'}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-brown-600 mb-1.5">
                  分类 <span className="text-rust-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(categoryLabels) as QuestionCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, category: cat }))}
                      className={cn(
                        'px-3 py-1.5 rounded-full text-xs font-medium transition-all',
                        form.category === cat
                          ? categoryColors[cat]
                          : 'bg-brown-50 text-brown-400 hover:bg-brown-100'
                      )}
                    >
                      {categoryLabels[cat]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-brown-600 mb-1.5">
                  提问内容 <span className="text-rust-500">*</span>
                </label>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                  placeholder="写下你想问的问题..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-brown-200 text-brown-700 bg-white resize-none focus:outline-none focus:ring-2 focus:ring-brown-300 focus:border-transparent leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-brown-600 mb-1.5">
                  引导提示 <span className="text-brown-300 text-xs">（可选）</span>
                </label>
                <input
                  type="text"
                  value={form.hint}
                  onChange={(e) => setForm((f) => ({ ...f, hint: e.target.value }))}
                  placeholder="给回答者一些提示或引导..."
                  className="w-full px-4 py-2.5 rounded-xl border border-brown-200 text-brown-700 bg-white focus:outline-none focus:ring-2 focus:ring-brown-300 focus:border-transparent"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingId(null);
                }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-brown-200 text-brown-600 font-medium hover:bg-brown-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={!form.content.trim()}
                className={cn(
                  'flex-1 px-4 py-2.5 rounded-xl font-medium transition-colors',
                  form.content.trim()
                    ? 'bg-teal-500 text-white hover:bg-teal-600'
                    : 'bg-brown-200 text-brown-400 cursor-not-allowed'
                )}
              >
                {editingId ? '保存修改' : '创建题目'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
              <X className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="font-serif text-lg font-bold text-brown-800 mb-2">
              确认删除
            </h3>
            <p className="text-brown-500 text-sm mb-6">
              删除后该自定义题目将无法恢复，已记录的回答仍会保留。确定要删除吗？
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-brown-200 text-brown-600 font-medium hover:bg-brown-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 text-white font-medium hover:bg-red-600 transition-colors"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
