"use client";
import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import 'github-markdown-css/github-markdown.css';

export default function NoteDetail({ note }) {
  const formatDate = (dateString) => {
    if (!dateString) return '';
    return format(new Date(dateString), 'yy-MM-dd');
  };

  if (!note) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center text-gray-500">
        请选择一个笔记查看详情
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="max-w-3xl mx-auto">
        {/* 笔记标题 */}
        <h1 className="text-2xl font-bold mb-4">{note.name}</h1>
        {/* 元信息 */}
        <div className="flex gap-4 text-sm text-gray-500 mb-6">
          <div>
            {formatDate(note.created_at)} 创建
          </div>
        </div>
        {/* 笔记内容 */}
        <div className="markdown-body">
          {note.content ? (
            <ReactMarkdown>
              {note.content}
            </ReactMarkdown>
          ) : (
            '无内容'
          )}
        </div>
        {/* 子笔记列表 */}
        {note.children && note.children.length > 0 && (
          <div className="mt-8">
            <h2 className="text-lg font-semibold mb-4">子笔记</h2>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              {note.children.map((child) => (
                <div
                  key={child.id}
                  className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                >
                  <h3 className="font-medium mb-2">{child.name}</h3>
                  <div className="markdown-body">
                    {child.content ? (
                      <ReactMarkdown>{child.content}</ReactMarkdown>
                    ) : (
                      '无内容'
                    )}
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatDate(child.created_at)} 创建
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}