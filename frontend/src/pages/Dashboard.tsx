import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/common/Navbar';
import { Card } from '../components/common/Card';
import { Loader } from '../components/common/Loader';
import { analyticsApi } from '../api/analytics';
import type { DashboardData } from '../types/analytics';
import { formatNumber, formatPercentage, formatDate } from '../utils/formatters';
import { TrendingUp, TrendingDown, Users, FileText, MousePointer, Eye } from 'lucide-react';
import './Dashboard.css';

export const Dashboard: React.FC = () => {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const dashboardData = await analyticsApi.getDashboard();
            setData(dashboardData);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to load dashboard');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <><Navbar /><Loader /></>;
    if (error) return <><Navbar /><div className="error-state">{error}</div></>;
    if (!data) return null;

    return (
        <>
            <Navbar />
            <div className="dashboard">
                <div className="dashboard-header">
                    <h1>Dashboard</h1>
                    <p className="subtitle">Overview of your social media performance</p>
                </div>

                {/* Summary Stats */}
                <div className="stats-grid">
                    <Card>
                        <div className="stat-card">
                            <div className="stat-icon blue">
                                <FileText />
                            </div>
                            <div className="stat-content">
                                <p className="stat-label">Total Posts</p>
                                <h3 className="stat-value">{data.summary.totalPosts}</h3>
                                <p className="stat-detail">
                                    {data.summary.publishedPosts} published, {data.summary.draftPosts} drafts
                                </p>
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <div className="stat-card">
                            <div className="stat-icon green">
                                <Users />
                            </div>
                            <div className="stat-content">
                                <p className="stat-label">Total Engagement</p>
                                <h3 className="stat-value">{formatNumber(data.summary.totalEngagement)}</h3>
                                <p className="stat-detail">
                                    {formatPercentage(data.summary.avgEngagementRate)} avg rate
                                </p>
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <div className="stat-card">
                            <div className="stat-icon purple">
                                <Eye />
                            </div>
                            <div className="stat-content">
                                <p className="stat-label">Impressions</p>
                                <h3 className="stat-value">{formatNumber(data.summary.totalImpressions)}</h3>
                                <p className="stat-detail">Total reach</p>
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <div className="stat-card">
                            <div className="stat-icon orange">
                                <MousePointer />
                            </div>
                            <div className="stat-content">
                                <p className="stat-label">Click Rate</p>
                                <h3 className="stat-value">{formatPercentage(data.summary.avgClickThroughRate)}</h3>
                                <p className="stat-detail">{formatNumber(data.summary.totalClicks)} clicks</p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* 7-Day Trend */}
                <Card title="7-Day Engagement Trend">
                    <div className="trend-card">
                        <div className="trend-value">
                            <h2>{formatNumber(data.engagement7Days.total)}</h2>
                            <p>Total Engagement (Last 7 Days)</p>
                        </div>
                        <div className={`trend-change ${data.engagement7Days.change >= 0 ? 'positive' : 'negative'}`}>
                            {data.engagement7Days.change >= 0 ? <TrendingUp /> : <TrendingDown />}
                            <span>{formatPercentage(Math.abs(data.engagement7Days.change))}</span>
                            <span className="trend-label">vs previous 7 days</span>
                        </div>
                    </div>
                </Card>

                {/* Top Posts */}
                <Card title="Top Performing Posts">
                    {data.topPosts.length > 0 ? (
                        <div className="table-container">
                            <table className="posts-table">
                                <thead>
                                    <tr>
                                        <th>Content</th>
                                        <th>Platform</th>
                                        <th>Engagement</th>
                                        <th>Rate</th>
                                        <th>Score</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.topPosts.map((post) => (
                                        <tr key={post.postId}>
                                            <td className="content-cell">{post.content}</td>
                                            <td>
                                                <span className={`platform-badge platform-${post.platform}`}>
                                                    {post.platform}
                                                </span>
                                            </td>
                                            <td>{formatNumber(post.totalEngagement)}</td>
                                            <td>{formatPercentage(post.engagementRate)}</td>
                                            <td>
                                                <span className="score-badge">{post.performanceScore.toFixed(1)}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="empty-state">No published posts yet</p>
                    )}
                </Card>

                {/* Recent Activity */}
                <Card title="Recent Activity">
                    {data.recentActivity.length > 0 ? (
                        <div className="activity-list">
                            {data.recentActivity.map((activity) => (
                                <div key={activity.postId} className="activity-item">
                                    <div className="activity-content">
                                        <p className="activity-text">{activity.content}</p>
                                        <span className={`status-badge status-${activity.status}`}>
                                            {activity.status}
                                        </span>
                                    </div>
                                    <p className="activity-date">{formatDate(activity.createdAt)}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="empty-state">No activity yet</p>
                    )}
                </Card>
            </div>
        </>
    );
};
