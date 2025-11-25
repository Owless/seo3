'use client';

import { useState } from 'react';
import Link from 'next/link';

interface ArticleForm {
  slug: string;
  title: string;
  description: string;
  keywords: string;
  author: string;
  date: string;
  content: string;
}

export default function AdminPage() {
  const [formData, setFormData] = useState<ArticleForm>({
    slug: '',
    title: '',
    description: '',
    keywords: '',
    author: '',
    date: new Date().toISOString().split('T')[0],
    content: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      // Преобразуем keywords из строки в массив
      const keywords = formData.keywords
        .split(',')
        .map(k => k.trim())
        .filter(k => k.length > 0);

      const article = {
        ...formData,
        keywords,
      };

      const response = await fetch('/api/articles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(article),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: '✅ Статья успешно создана!' });
        // Очищаем форму
        setFormData({
          slug: '',
          title: '',
          description: '',
          keywords: '',
          author: formData.author, // Сохраняем автора
          date: new Date().toISOString().split('T')[0],
          content: '',
        });
      } else {
        setMessage({ type: 'error', text: '❌ Ошибка при создании статьи' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '❌ Ошибка соединения' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateSlug = () => {
    const slug = formData.title
      .toLowerCase()
      .replace(/[^а-яёa-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
    setFormData({ ...formData, slug });
  };

  const insertMarkdown = (before: string, after: string = '') => {
    const textarea = document.getElementById('content') as HTMLTextAreaElement;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = formData.content.substring(start, end);
    const newText = 
      formData.content.substring(0, start) +
      before + selectedText + after +
      formData.content.substring(end);
    setFormData({ ...formData, content: newText });
    
    // Возвращаем фокус
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length);
    }, 0);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                🎨 Админ-панель
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Создание новых статей
              </p>
            </div>
            <Link
              href="/"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              ← Вернуться на сайт
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          {/* Сообщение о результате */}
          {message && (
            <div
              className={`mb-6 p-4 rounded-lg ${
                message.type === 'success'
                  ? 'bg-green-100 text-green-800 border border-green-200'
                  : 'bg-red-100 text-red-800 border border-red-200'
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Основная информация */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                📝 Основная информация
              </h2>

              <div className="space-y-4">
                {/* Заголовок */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Заголовок статьи *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Например: Как сделать велосипед своими руками"
                  />
                </div>

                {/* Slug */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL (slug) *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="kak-sdelat-velosiped"
                    />
                    <button
                      type="button"
                      onClick={generateSlug}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Сгенерировать
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Будет доступно по адресу: /{formData.slug || 'your-url'}
                  </p>
                </div>

                {/* Описание */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Описание (для SEO) *
                  </label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Краткое описание статьи для поисковых систем (150-160 символов)"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.description.length} / 160 символов
                  </p>
                </div>

                {/* Ключевые слова */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ключевые слова *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.keywords}
                    onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="велосипед, как сделать, своими руками"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Через запятую (3-5 слов)
                  </p>
                </div>

                {/* Автор и дата */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Автор *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.author}
                      onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ваше имя"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Дата публикации *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Контент */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">
                  ✍️ Контент статьи
                </h2>
                <button
                  type="button"
                  onClick={() => setPreviewMode(!previewMode)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  {previewMode ? '📝 Редактировать' : '👁️ Предпросмотр'}
                </button>
              </div>

              {/* Панель инструментов Markdown */}
              {!previewMode && (
                <div className="mb-3 flex flex-wrap gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <button
                    type="button"
                    onClick={() => insertMarkdown('# ', '')}
                    className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 text-sm font-medium"
                    title="Заголовок 1"
                  >
                    H1
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('## ', '')}
                    className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 text-sm font-medium"
                    title="Заголовок 2"
                  >
                    H2
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('### ', '')}
                    className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 text-sm font-medium"
                    title="Заголовок 3"
                  >
                    H3
                  </button>
                  <div className="border-l border-gray-300 mx-1"></div>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('**', '**')}
                    className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 text-sm font-bold"
                    title="Жирный"
                  >
                    B
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('*', '*')}
                    className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 text-sm italic"
                    title="Курсив"
                  >
                    I
                  </button>
                  <div className="border-l border-gray-300 mx-1"></div>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('- ', '')}
                    className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 text-sm"
                    title="Список"
                  >
                    • Список
                  </button>
                </div>
              )}

              {/* Редактор или предпросмотр */}
              {previewMode ? (
                <div 
                  className="prose max-w-none p-4 border border-gray-300 rounded-lg min-h-[400px] bg-white"
                  dangerouslySetInnerHTML={{ 
                    __html: formData.content
                      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
                      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
                      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
                      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                      .replace(/\*(.*?)\*/g, '<em>$1</em>')
                      .replace(/^\- (.*$)/gim, '<li>$1</li>')
                      .split('\n\n')
                      .map(p => p.startsWith('<') ? p : `<p>${p}</p>`)
                      .join('\n')
                  }}
                />
              ) : (
                <textarea
                  id="content"
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={20}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                  placeholder="# Заголовок статьи

Ваш текст здесь...

## Подзаголовок

- Пункт списка 1
- Пункт списка 2

**Жирный текст** и *курсив*"
                />
              )}

              <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">
                  <strong>💡 Подсказка:</strong> Используйте Markdown для форматирования:
                  <code className="mx-1 px-2 py-0.5 bg-blue-100 rounded"># Заголовок</code>
                  <code className="mx-1 px-2 py-0.5 bg-blue-100 rounded">**жирный**</code>
                  <code className="mx-1 px-2 py-0.5 bg-blue-100 rounded">*курсив*</code>
                  <code className="mx-1 px-2 py-0.5 bg-blue-100 rounded">- список</code>
                </p>
              </div>
            </div>

            {/* Кнопка отправки */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? '⏳ Создание...' : '✅ Создать статью'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm('Очистить форму?')) {
                    setFormData({
                      slug: '',
                      title: '',
                      description: '',
                      keywords: '',
                      author: formData.author,
                      date: new Date().toISOString().split('T')[0],
                      content: '',
                    });
                  }
                }}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                🗑️ Очистить
              </button>
            </div>
          </form>

          {/* Инструкция */}
          <div className="mt-8 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6 border border-purple-200">
            <h3 className="text-lg font-bold text-gray-900 mb-3">
              📚 Как использовать редактор
            </h3>
            <div className="space-y-2 text-sm text-gray-700">
              <p>1. Заполните все обязательные поля (*)</p>
              <p>2. Используйте кнопку "Сгенерировать" для автоматического создания URL</p>
              <p>3. Пишите контент в формате Markdown или используйте панель инструментов</p>
              <p>4. Используйте "Предпросмотр" для проверки форматирования</p>
              <p>5. Нажмите "Создать статью" - она автоматически появится на сайте!</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
