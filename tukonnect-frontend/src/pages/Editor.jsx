import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const Editor = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showPublishOptions, setShowPublishOptions] = useState(false);
  const [tags, setTags] = useState('');
  const [isDraft, setIsDraft] = useState(true);
  const titleRef = useRef(null);
  const contentRef = useRef(null);

  // Auto-focus on title when component mounts
  useEffect(() => {
    if (titleRef.current) {
      titleRef.current.focus();
    }
  }, []);

  // Handle title changes
  const handleTitleChange = (e) => {
    setTitle(e.target.value);
  };

  // Handle content changes
  const handleContentChange = (e) => {
    setContent(e.target.value);
  };

  // Handle tags changes
  const handleTagsChange = (e) => {
    setTags(e.target.value);
  };

  // Save as draft
  const handleSaveDraft = async () => {
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Draft saved:', { title, content, tags });
      setIsDraft(true);
    } catch (error) {
      console.error('Error saving draft:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Publish article
  const handlePublish = async () => {
    if (!title.trim() || !content.trim()) {
      alert('Please add a title and content before publishing.');
      return;
    }

    setIsPublishing(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Article published:', { title, content, tags });
      setIsDraft(false);
      setShowPublishOptions(false);
      // Navigate to the published article
      navigate('/');
    } catch (error) {
      console.error('Error publishing article:', error);
    } finally {
      setIsPublishing(false);
    }
  };

  // Handle keyboard shortcuts
  const handleKeyDown = (e) => {
    // Ctrl/Cmd + S to save draft
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      handleSaveDraft();
    }
    // Ctrl/Cmd + Enter to publish
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handlePublish();
    }
  };

  // Handle escape key to close publish options
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setShowPublishOptions(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left side - Back button */}
            <button
              onClick={() => navigate(-1)}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm font-medium">Back</span>
            </button>

            {/* Right side - Action buttons */}
            <div className="flex items-center space-x-3">
              {/* Save Draft Button */}
              <button
                onClick={handleSaveDraft}
                disabled={isSaving || isPublishing}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSaving ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
                    <span>Saving...</span>
                  </div>
                ) : (
                  'Save draft'
                )}
              </button>

              {/* Publish Button */}
              <div className="relative">
                <button
                  onClick={() => setShowPublishOptions(!showPublishOptions)}
                  disabled={isPublishing}
                  className="px-6 py-2 text-sm font-medium text-white bg-green-600 rounded-full hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isPublishing ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Publishing...</span>
                    </div>
                  ) : (
                    'Publish'
                  )}
                </button>

                {/* Publish Options Dropdown */}
                {showPublishOptions && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 py-4 px-6 z-20">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Publish your story</h3>
                    
                    {/* Tags Input */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tags (optional)
                      </label>
                      <input
                        type="text"
                        value={tags}
                        onChange={handleTagsChange}
                        placeholder="Add tags separated by commas..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                      />
                    </div>

                    {/* Publish Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <button
                        onClick={() => setShowPublishOptions(false)}
                        className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handlePublish}
                        disabled={!title.trim() || !content.trim() || isPublishing}
                        className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-full hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Publish now
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Editor Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Author Info */}
        <div className="mb-8">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-gray-700">
                {user?.first_name?.[0] || user?.username?.[0] || 'U'}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                {user?.first_name || user?.username || 'User'}
              </p>
              <p className="text-xs text-gray-500">Draft</p>
            </div>
          </div>
        </div>

        {/* Title Input */}
        <div className="mb-8">
          <input
            ref={titleRef}
            type="text"
            value={title}
            onChange={handleTitleChange}
            onKeyDown={handleKeyDown}
            placeholder="Title"
            className="w-full text-4xl font-bold text-gray-900 placeholder-gray-400 border-none outline-none resize-none bg-transparent"
            style={{ lineHeight: '1.2' }}
          />
        </div>

        {/* Content Editor */}
        <div className="mb-8">
          <textarea
            ref={contentRef}
            value={content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            placeholder="Tell your story..."
            className="w-full text-lg text-gray-900 placeholder-gray-400 border-none outline-none resize-none bg-transparent"
            style={{ 
              minHeight: '500px',
              lineHeight: '1.6',
              fontFamily: 'Georgia, Times New Roman, serif'
            }}
          />
        </div>

        {/* Editor Tips */}
        <div className="mt-12 pt-8 border-t border-gray-100">
          <div className="text-sm text-gray-500 space-y-2">
            <p><strong>Tips:</strong></p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Use <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Ctrl/Cmd + S</kbd> to save draft</li>
              <li>Use <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Ctrl/Cmd + Enter</kbd> to publish</li>
              <li>Press <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Esc</kbd> to close publish options</li>
              <li>Add tags to help readers discover your story</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Click outside to close publish options */}
      {showPublishOptions && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setShowPublishOptions(false)}
        />
      )}
    </div>
  );
};

export default Editor;
