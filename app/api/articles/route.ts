import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile } from 'fs/promises';
import path from 'path';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'articles.ts');
    const content = await readFile(filePath, 'utf-8');
    
    // Извлекаем массив статей из файла
    const match = content.match(/export const articles: Article\[\] = (\[[\s\S]*?\]);/);
    if (match) {
      const articlesString = match[1];
      // Преобразуем в JSON (упрощённая версия)
      const articles = eval(articlesString);
      return NextResponse.json({ articles });
    }
    
    return NextResponse.json({ articles: [] });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to read articles' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const article = await request.json();
    
    // Читаем текущий файл
    const filePath = path.join(process.cwd(), 'data', 'articles.ts');
    const content = await readFile(filePath, 'utf-8');
    
    // Создаём новую статью
    const newArticle = `  {
    slug: "${article.slug}",
    title: "${article.title}",
    description: "${article.description}",
    keywords: [${article.keywords.map((k: string) => `"${k}"`).join(', ')}],
    author: "${article.author}",
    date: "${article.date}",
    content: \`${article.content}\`
  }`;
    
    // Находим массив статей и добавляем новую
    const updatedContent = content.replace(
      /export const articles: Article\[\] = \[([\s\S]*?)\];/,
      `export const articles: Article[] = [$1,\n${newArticle}\n];`
    );
    
    await writeFile(filePath, updatedContent, 'utf-8');
    
    return NextResponse.json({ success: true, message: 'Article created' });
  } catch (error) {
    console.error('Error creating article:', error);
    return NextResponse.json({ error: 'Failed to create article' }, { status: 500 });
  }
}
