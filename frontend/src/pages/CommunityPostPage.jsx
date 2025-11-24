import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  getPostById,
  addResponse,
  upvotePost,
  upvoteResponse,
  acceptResponse,
  updatePost,
  deletePost,
  clearCurrentPost,
} from '../store/slices/communitySlice';
import {
  ArrowLeft, ArrowUp, MessageSquare, Eye, Clock, User,
  CheckCircle, Edit, Trash2, Send, Check
} from 'lucide-react';

const CommunityPostPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentPost, isLoading } = useSelector((state) => state.community);
  const { user } = useSelector((state) => state.auth);

  const [responseContent, setResponseContent] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({
    title: '',
    description: '',
    category: '',
    isResolved: false,
  });

  useEffect(() => {
    dispatch(getPostById(id));
    return () => {
      dispatch(clearCurrentPost());
    };
  }, [id]);

  useEffect(() => {
    if (currentPost) {
      setEditData({
        title: currentPost.title,
        description: currentPost.description,
        category: currentPost.category,
        isResolved: currentPost.isResolved,
      });
    }
  }, [currentPost]);

  const handleAddResponse = async (e) => {
    e.preventDefault();
    if (!responseContent.trim()) return;

    await dispatch(addResponse({ postId: id, content: responseContent }));
    setResponseContent('');
  };

  const handleUpvotePost = () => {
    dispatch(upvotePost(id));
  };

  const handleUpvoteResponse = (responseId) => {
    dispatch(upvoteResponse({ postId: id, responseId }));
  };

  const handleAcceptResponse = (responseId) => {
    dispatch(acceptResponse({ postId: id, responseId }));
  };

  const handleUpdatePost = async (e) => {
    e.preventDefault();
    await dispatch(updatePost({ postId: id, postData: editData }));
    setShowEditModal(false);
  };

  const handleDeletePost = async () => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      await dispatch(deletePost(id));
      navigate('/dashboard/community');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"></div>
      </div>
    );
  }

  if (!currentPost) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-12 text-center border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Question not found</h3>
        <button
          onClick={() => navigate('/dashboard/community')}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Back to Community
        </button>
      </div>
    );
  }

  const isOwner = currentPost.user?._id === user?.id;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate('/dashboard/community')}
        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Community
      </button>

      {/* Post */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        {/* Post Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{currentPost.title}</h1>
                {currentPost.isResolved && (
                  <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-sm font-semibold flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Solved
                  </span>
                )}
              </div>
              
              {/* Tags */}
              {currentPost.tags && currentPost.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {currentPost.tags.map((tag, idx) => (
                    <span key={idx} className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {currentPost.user?.name || 'Anonymous'}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {formatDate(currentPost.createdAt)}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  {currentPost.views} views
                </span>
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs">
                  {currentPost.category}
                </span>
              </div>
            </div>

            {/* Actions */}
            {isOwner && (
              <div className="flex gap-2">
                <button
                  onClick={() => setShowEditModal(true)}
                  className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                >
                  <Edit className="w-5 h-5" />
                </button>
                <button
                  onClick={handleDeletePost}
                  className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Post Content */}
        <div className="p-6 flex gap-4">
          {/* Upvote */}
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={handleUpvotePost}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            >
              <ArrowUp className="w-6 h-6 text-gray-600 dark:text-gray-400" />
            </button>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {currentPost.upvoteCount || currentPost.upvotes?.length || 0}
            </span>
          </div>

          {/* Description */}
          <div className="flex-1">
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{currentPost.description}</p>
          </div>
        </div>
      </div>

      {/* Responses Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          {currentPost.responses?.length || 0} Answers
        </h2>

        {/* Add Response Form */}
        <form onSubmit={handleAddResponse} className="mb-6">
          <textarea
            value={responseContent}
            onChange={(e) => setResponseContent(e.target.value)}
            placeholder="Share your answer or insights..."
            rows="4"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={!responseContent.trim()}
            className="mt-3 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            Post Answer
          </button>
        </form>

        {/* Responses List */}
        <div className="space-y-4">
          {currentPost.responses && currentPost.responses.length > 0 ? (
            currentPost.responses
              .sort((a, b) => {
                // Accepted answers first
                if (a.isAccepted && !b.isAccepted) return -1;
                if (!a.isAccepted && b.isAccepted) return 1;
                // Then by upvotes
                return (b.upvotes?.length || 0) - (a.upvotes?.length || 0);
              })
              .map((response) => (
                <div
                  key={response._id}
                  className={`border rounded-lg p-4 ${
                    response.isAccepted
                      ? 'border-green-500 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
                >
                  <div className="flex gap-4">
                    {/* Upvote */}
                    <div className="flex flex-col items-center gap-2">
                      <button
                        onClick={() => handleUpvoteResponse(response._id)}
                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                      >
                        <ArrowUp className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      </button>
                      <span className="text-sm font-bold text-gray-900 dark:text-white">
                        {response.upvotes?.length || 0}
                      </span>
                      {isOwner && !response.isAccepted && (
                        <button
                          onClick={() => handleAcceptResponse(response._id)}
                          className="p-1 rounded hover:bg-green-100 dark:hover:bg-green-900/30 transition"
                          title="Mark as accepted answer"
                        >
                          <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                        </button>
                      )}
                    </div>

                    {/* Response Content */}
                    <div className="flex-1">
                      {response.isAccepted && (
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                          <span className="text-sm font-semibold text-green-700 dark:text-green-300">
                            Accepted Answer
                          </span>
                        </div>
                      )}
                      
                      <p className="text-gray-700 dark:text-gray-300 mb-3 whitespace-pre-wrap">
                        {response.content}
                      </p>

                      <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          {response.user?.name || 'Anonymous'}
                        </span>
                        <span>{formatDate(response.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">
              No answers yet. Be the first to help!
            </p>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Question</h2>
            </div>

            <form onSubmit={handleUpdatePost} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={editData.title}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Description *
                </label>
                <textarea
                  required
                  value={editData.description}
                  onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  rows="6"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                ></textarea>
              </div>

              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editData.isResolved}
                    onChange={(e) => setEditData({ ...editData, isResolved: e.target.checked })}
                    className="w-4 h-4 text-blue-600 dark:border-gray-600"
                  />
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Mark as resolved
                  </span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunityPostPage;
