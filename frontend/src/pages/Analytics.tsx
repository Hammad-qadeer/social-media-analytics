import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/common/Navbar';
import { Card } from '../components/common/Card';
import { Loader } from '../components/common/Loader';
import { analyticsApi } from '../api/analytics';
import type { TrendsData, OptimalTime } from '../types/analytics';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatNumber, getDayName, getTimeLabel } from '../utils/formatters';
import './Analytics.css';

export const Analytics: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'trends' | 'optimal'>('trends');
    const [trendsData, setTrendsData] = useState<TrendsData | null>(null);
    const [optimalTimes, setOptimalTimes] = useState<OptimalTime[]>([]);
    const [loading, setLoading] = useState(true);

    const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('30d');
    const [granularity, setGranularity] = useState<'hourly' | 'daily' | 'weekly'>('daily');
    const [metric, setMetric] = useState<'engagement' | 'likes' | 'comments' | 'shares' | 'clicks' | 'impressions'>('engagement');

    useEffect(() => {
        if (activeTab === 'trends') {
            fetchTrends();
        } else {
            fetchOptimalTimes();
        }
    }, [activeTab, period, granularity, metric]);

    const fetchTrends = async () => {
        setLoading(true);
        try {
            const data = await analyticsApi.getTrends({ period, granularity, metric });
            setTrendsData(data);
        } catch (error) {
            console.error('Failed to fetch trends:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchOptimalTimes = async () => {
        setLoading(true);
        try {
            const data = await analyticsApi.getOptimalTimes();
            setOptimalTimes(data.optimalTimes);
        } catch (error) {
            console.error('Failed to fetch optimal times:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Navbar />
            <div className="analytics-page">
                <div className="analytics-header">
                    <h1>Analytics</h1>
                    <p className="subtitle">Insights and trends from your posts</p>
                </div>

                <div className="tabs">
                    <button
                        className={`tab ${activeTab === 'trends' ? 'active' : ''}`}
                        onClick={() => setActiveTab('trends')}
                    >
                        Engagement Trends
                    </button>
                    <button
                        className={`tab ${activeTab === 'optimal' ? 'active' : ''}`}
                        onClick={() => setActiveTab('optimal')}
                    >
                        Optimal Posting Times
                    </button>
                </div>

                {activeTab === 'trends' ? (
                    <>
                        <Card>
                            <div className="filters">
                                <div className="filter-group">
                                    <label>Period</label>
                                    <select value={period} onChange={(e) => setPeriod(e.target.value as any)} className="filter-select">
                                        <option value="7d">Last 7 Days</option>
                                        <option value="30d">Last 30 Days</option>
                                        <option value="90d">Last 90 Days</option>
                                    </select>
                                </div>

                                <div className="filter-group">
                                    <label>Granularity</label>
                                    <select value={granularity} onChange={(e) => setGranularity(e.target.value as any)} className="filter-select">
                                        <option value="hourly">Hourly</option>
                                        <option value="daily">Daily</option>
                                        <option value="weekly">Weekly</option>
                                    </select>
                                </div>

                                <div className="filter-group">
                                    <label>Metric</label>
                                    <select value={metric} onChange={(e) => setMetric(e.target.value as any)} className="filter-select">
                                        <option value="engagement">Total Engagement</option>
                                        <option value="likes">Likes</option>
                                        <option value="comments">Comments</option>
                                        <option value="shares">Shares</option>
                                        <option value="clicks">Clicks</option>
                                        <option value="impressions">Impressions</option>
                                    </select>
                                </div>
                            </div>
                        </Card>

                        {loading ? (
                            <Loader />
                        ) : trendsData ? (
                            <>
                                <Card title="Summary">
                                    <div className="summary-grid">
                                        <div className="summary-item">
                                            <p className="summary-label">Total</p>
                                            <h3>{formatNumber(trendsData.summary.total)}</h3>
                                        </div>
                                        <div className="summary-item">
                                            <p className="summary-label">Average</p>
                                            <h3>{formatNumber(trendsData.summary.average)}</h3>
                                        </div>
                                        <div className="summary-item">
                                            <p className="summary-label">Peak</p>
                                            <h3>{formatNumber(trendsData.summary.peak)}</h3>
                                        </div>
                                        <div className="summary-item">
                                            <p className="summary-label">Growth</p>
                                            <h3 className={trendsData.summary.growth >= 0 ? 'positive' : 'negative'}>
                                                {trendsData.summary.growth >= 0 ? '+' : ''}{trendsData.summary.growth.toFixed(1)}%
                                            </h3>
                                        </div>
                                    </div>
                                </Card>

                                <Card title="Trend Chart">
                                    <ResponsiveContainer width="100%" height={400}>
                                        <LineChart data={trendsData.data}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="timestamp" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} name={metric} />
                                            {trendsData.data[0]?.movingAvg7d !== undefined && (
                                                <Line type="monotone" dataKey="movingAvg7d" stroke="#22c55e" strokeWidth={1} name="7-day MA" strokeDasharray="5 5" />
                                            )}
                                        </LineChart>
                                    </ResponsiveContainer>
                                </Card>
                            </>
                        ) : (
                            <Card>
                                <p className="empty-state">No trend data available</p>
                            </Card>
                        )}
                    </>
                ) : (
                    <Card title="Best Times to Post">
                        {loading ? (
                            <Loader />
                        ) : optimalTimes.length > 0 ? (
                            <div className="optimal-times-list">
                                {optimalTimes.map((time, index) => (
                                    <div key={`${time.dayOfWeek}-${time.hourOfDay}`} className="optimal-time-item">
                                        <div className="time-rank">#{index + 1}</div>
                                        <div className="time-details">
                                            <h4>{getDayName(time.dayOfWeek)} at {getTimeLabel(time.hourOfDay)}</h4>
                                            <p>Avg Engagement: {time.averageEngagement.toFixed(1)}</p>
                                        </div>
                                        <div className="time-stats">
                                            <div className="confidence">
                                                <span className="label">Confidence</span>
                                                <div className="confidence-bar">
                                                    <div
                                                        className="confidence-fill"
                                                        style={{ width: `${time.confidenceScore * 100}%` }}
                                                    />
                                                </div>
                                                <span className="value">{(time.confidenceScore * 100).toFixed(0)}%</span>
                                            </div>
                                            <p className="sample-size">{time.sampleSize} samples</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="empty-state">No optimal times data available yet. Publish more posts to see insights!</p>
                        )}
                    </Card>
                )}
            </div>
        </>
    );
};
