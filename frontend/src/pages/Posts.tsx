import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/common/Navbar';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Loader } from '../components/common/Loader';
import { postsApi } from '../api/posts';
import type { Post, CreatePostRequest } from '../types/post';
import { formatDateTime } from '../utils/formatters';
import { Plus } from 'lucide-react';
import './Posts.css';

export const Posts: React.FC = () => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [creating, setCreating] = useState(false);
    const [formData, setFormData] = useState<CreatePostRequest>({
        content: '',
        platform: 'twitter',
        status: 'draft',
    });

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            const data = await postsApi.getPosts({ limit: 50 });
            setPosts(data.posts);
        } catch (error) {
            console.error('Failed to fetch posts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);

        try {
            await postsApi.createPost(formData);
            setShowModal(false);
            setFormData({ content: '', platform: 'twitter', status: 'draft' });
            await fetchPosts();
        } catch (error) {
            console.error('Failed to create post:', error);
            alert('Failed to create post');
        } finally {
            setCreating(false);
        }
    };

    return (
        <>
            <Navbar />
            <div className="posts-page">
                <div className="posts-header">
                    <div>
                        <h1>Posts</h1>
                        <p className="subtitle">Manage your social media posts</p>
                    </div>
                    <Button onClick={() => setShowModal(true)}>
                        <Plus size={18} />
                        Create Post
                    </Button>
                </div>

                {loading ? (
                    <Loader />
                ) : (
                    <Card>
                        {posts.length > 0 ? (
                            <div className="table-container">
                                <table className="posts-table">
                                    <thead>
                                        <tr>
                                            <th>Content</th>
                                            <th>Platform</th>
                                            <th>Status</th>
                                            <th>Created</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {posts.map((post) => (
                                            <tr key={post._id}>
                                                <td className="content-cell">{post.content}</td>
                                                <td>
                                                    <span className={`platform-badge platform-${post.platform}`}>
                                                        {post.platform}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={`status-badge status-${post.status}`}>
                                                        {post.status}
                                                    </span>
                                                </td>
                                                <td>{formatDateTime(post.createdAt)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="empty-state">No posts yet. Create your first post!</p>
                        )}
                    </Card>
                )}

                {/* Create Post Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <h2>Create New Post</h2>
                            <form onSubmit={handleCreate} className="post-form">
                                <div className="form-group">
                                    <label>Content</label>
                                    <textarea
                                        value={formData.content}
                                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                        required
                                        maxLength={1000}
                                        rows={6}
                                        className="form-textarea"
                                        placeholder="What's on your mind?"
                                    />
                                    <p className="char-count">{formData.content.length}/1000</p>
                                </div>

                                <div className="form-group">
                                    <label>Platform</label>
                                    <select
                                        value={formData.platform}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                platform: e.target.value as any,
                                            })
                                        }
                                        className="form-select"
                                    >
                                        <option value="facebook">Facebook</option>
                                        <option value="twitter">Twitter</option>
                                        <option value="instagram">Instagram</option>
                                        <option value="linkedin">LinkedIn</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Status</label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) =>
                                            setFormData({ ...formData, status: e.target.value as any })
                                        }
                                        className="form-select"
                                    >
                                        <option value="draft">Save as Draft</option>
                                        <option value="published">Publish Now</option>
                                    </select>
                                </div>

                                <div className="modal-actions">
                                    <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" loading={creating}>
                                        Create Post
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};
