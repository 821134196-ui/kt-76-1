import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Download,
  FileText,
  Sparkles,
  Clock,
  User,
  CheckSquare,
  MessageSquare,
  Bookmark,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';
import { useAppStore } from '../stores/appStore';
import { StatusBadge } from '../components/StatusBadge';
import type { TranscriptionSegment } from '../types';

export function MeetingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'transcription' | 'summary'>('transcription');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [highlightedSegment, setHighlightedSegment] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const { currentMeeting, setCurrentMeeting, updateTranscription, updateSummary, setLoading } = useAppStore();

  useEffect(() => {
    if (id) {
      loadMeeting(id);
    }
    return () => setCurrentMeeting(null);
  }, [id]);

  useEffect(() => {
    if (currentMeeting?.meeting?.status === 'processing' && !isPolling) {
      startPolling();
    }
  }, [currentMeeting?.meeting?.status]);

  const loadMeeting = async (meetingId: string) => {
    setLoading(true);
    try {
      const result = await api.meetings.get(meetingId);
      setCurrentMeeting(result);
    } catch (error) {
      console.error('Failed to load meeting:', error);
    } finally {
      setLoading(false);
    }
  };

  const startPolling = () => {
    setIsPolling(true);
    const poll = async () => {
      if (!id) return;
      try {
        const result = await api.meetings.get(id);
        setCurrentMeeting(result);
        
        if (result.meeting.status === 'processing') {
          setTimeout(poll, 3000);
        } else {
          setIsPolling(false);
        }
      } catch {
        setIsPolling(false);
      }
    };
    poll();
  };

  const handleGenerateSummary = async () => {
    if (!id || !currentMeeting?.transcription) return;
    try {
      await api.meetings.summarize(id);
      startPolling();
    } catch (error) {
      console.error('Failed to generate summary:', error);
    }
  };

  const handleExportMarkdown = async () => {
    if (!id) return;
    try {
      const markdown = await api.meetings.exportMarkdown(id);
      const blob = new Blob([markdown], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentMeeting?.meeting?.title || 'meeting'}.md`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export:', error);
    }
  };

  const handleSegmentClick = (segment: TranscriptionSegment) => {
    setCurrentTime(segment.startTime);
    setHighlightedSegment(segment.id);
    if (audioRef.current) {
      audioRef.current.currentTime = segment.startTime;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getSpeakerColor = (speakerLabel?: string) => {
    const speakers = currentMeeting?.transcription?.speakers || [];
    const speaker = speakers.find(s => s.label === speakerLabel);
    return speaker?.color || '#64748b';
  };

  const getSpeakerName = (speakerLabel?: string) => {
    const speakers = currentMeeting?.transcription?.speakers || [];
    const speaker = speakers.find(s => s.label === speakerLabel);
    return speaker?.name || speakerLabel || '未知';
  };

  const duration = currentMeeting?.audio?.durationSeconds || 90;

  return (
    <div className="h-full flex flex-col -m-6">
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/meetings')}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-500" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {currentMeeting?.meeting?.title || '加载中...'}
              </h1>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-sm text-slate-500">
                  {new Date(currentMeeting?.meeting?.createdAt || '').toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
                <span className="text-sm text-slate-500">
                  时长: {formatTime(duration)}
                </span>
                {currentMeeting?.meeting && (
                  <StatusBadge status={currentMeeting.meeting.status} />
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {currentMeeting?.summary && (
              <button
                onClick={handleExportMarkdown}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-xl transition-colors"
              >
                <Download className="w-4 h-4" />
                导出
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-5">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-12 h-12 bg-sky-500 hover:bg-sky-600 rounded-full flex items-center justify-center text-white transition-colors shadow-lg shadow-sky-500/30"
            >
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
            </button>
            <button className="p-2 text-slate-400 hover:text-white transition-colors">
              <SkipBack className="w-5 h-5" />
            </button>
            <button className="p-2 text-slate-400 hover:text-white transition-colors">
              <SkipForward className="w-5 h-5" />
            </button>
            <div className="flex-1 mx-4">
              <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-500 rounded-full transition-all duration-300"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                />
              </div>
            </div>
            <span className="text-sm text-slate-300 font-mono min-w-[100px] text-right">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
            <button className="p-2 text-slate-400 hover:text-white transition-colors">
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
          <div className="h-12 flex items-center gap-0.5">
            {Array.from({ length: 60 }).map((_, i) => (
              <div
                key={i}
                className="flex-1 bg-sky-500/60 rounded-full"
                style={{ height: `${20 + Math.random() * 60}%` }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex border-b border-slate-200 bg-white">
        <button
          onClick={() => setActiveTab('transcription')}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'transcription'
              ? 'border-sky-500 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            转写内容
          </div>
        </button>
        <button
          onClick={() => setActiveTab('summary')}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'summary'
              ? 'border-sky-500 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            智能纪要
          </div>
        </button>
      </div>

      <div className="flex-1 overflow-auto bg-slate-50">
        {activeTab === 'transcription' ? (
          <div className="max-w-4xl mx-auto p-6">
            {currentMeeting?.transcription?.status === 'completed' ? (
              <div className="space-y-2">
                {currentMeeting.transcription.segments.map((segment) => (
                  <div
                    key={segment.id}
                    onClick={() => handleSegmentClick(segment)}
                    className={`group p-4 rounded-xl cursor-pointer transition-all ${
                      highlightedSegment === segment.id
                        ? 'bg-sky-50 border-2 border-sky-200'
                        : 'bg-white hover:bg-slate-50 border-2 border-transparent'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${getSpeakerColor(segment.speakerLabel)}20` }}
                      >
                        <User
                          className="w-5 h-5"
                          style={{ color: getSpeakerColor(segment.speakerLabel) }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="font-medium text-sm"
                            style={{ color: getSpeakerColor(segment.speakerLabel) }}
                          >
                            {getSpeakerName(segment.speakerLabel)}
                          </span>
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatTime(segment.startTime)}
                          </span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{segment.text}</p>
                      </div>
                      <button className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-slate-100 rounded-lg transition-all">
                        <Bookmark className="w-4 h-4 text-slate-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-2xl flex items-center justify-center">
                  {currentMeeting?.transcription?.status === 'processing' ? (
                    <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
                  ) : (
                    <FileText className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                <p className="text-slate-700 font-medium">
                  {currentMeeting?.transcription?.status === 'processing'
                    ? '正在转写中...'
                    : '等待转写'}
                </p>
                <p className="text-slate-500 mt-1">
                  {currentMeeting?.transcription?.status === 'processing'
                    ? '语音识别需要一些时间，请耐心等待'
                    : '上传音频后自动开始转写'}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-4xl mx-auto p-6">
            {currentMeeting?.summary?.status === 'completed' ? (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h3 className="flex items-center gap-2 font-semibold text-slate-900 mb-4">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    会议摘要
                  </h3>
                  <p className="text-slate-600 leading-relaxed">
                    {currentMeeting.summary.summaryText}
                  </p>
                </div>

                {currentMeeting.summary.topics.length > 0 && (
                  <div className="bg-white rounded-2xl p-6 shadow-sm">
                    <h3 className="flex items-center gap-2 font-semibold text-slate-900 mb-4">
                      <MessageSquare className="w-5 h-5 text-sky-500" />
                      议题讨论
                    </h3>
                    <div className="space-y-4">
                      {currentMeeting.summary.topics.map((topic, index) => (
                        <div key={topic.id} className="border-l-2 border-sky-200 pl-4">
                          <h4 className="font-medium text-slate-800">
                            {index + 1}. {topic.title}
                          </h4>
                          {topic.content && (
                            <p className="text-slate-600 text-sm mt-1">{topic.content}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {currentMeeting.summary.decisions.length > 0 && (
                  <div className="bg-white rounded-2xl p-6 shadow-sm">
                    <h3 className="flex items-center gap-2 font-semibold text-slate-900 mb-4">
                      <CheckSquare className="w-5 h-5 text-emerald-500" />
                      会议决议
                    </h3>
                    <div className="space-y-3">
                      {currentMeeting.summary.decisions.map((decision, index) => (
                        <div key={decision.id} className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-sm font-medium">
                            {index + 1}
                          </span>
                          <div>
                            <p className="text-slate-700">{decision.content}</p>
                            {decision.context && (
                              <p className="text-slate-500 text-sm mt-1">
                                背景: {decision.context}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {currentMeeting.summary.actionItems.length > 0 && (
                  <div className="bg-white rounded-2xl p-6 shadow-sm">
                    <h3 className="flex items-center gap-2 font-semibold text-slate-900 mb-4">
                      <CheckSquare className="w-5 h-5 text-amber-500" />
                      待办事项
                    </h3>
                    <div className="space-y-3">
                      {currentMeeting.summary.actionItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start gap-3 p-3 bg-amber-50 rounded-xl"
                        >
                          <input
                            type="checkbox"
                            className="mt-1 w-5 h-5 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                          />
                          <div className="flex-1">
                            <p className="text-slate-700">{item.content}</p>
                            <div className="flex items-center gap-4 mt-1 text-sm">
                              {item.assignee && (
                                <span className="text-slate-500">负责人: {item.assignee}</span>
                              )}
                              {item.dueDate && (
                                <span className="text-amber-600">截止: {item.dueDate}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : currentMeeting?.transcription?.status === 'completed' ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-200">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <p className="text-slate-700 font-medium mb-2">转写已完成</p>
                <p className="text-slate-500 mb-6">点击下方按钮生成智能会议纪要</p>
                <button
                  onClick={handleGenerateSummary}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-medium rounded-xl transition-all shadow-lg shadow-amber-200"
                >
                  <Sparkles className="w-5 h-5" />
                  生成会议纪要
                </button>
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-2xl flex items-center justify-center">
                  {currentMeeting?.meeting?.status === 'processing' ? (
                    <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
                  ) : (
                    <Clock className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                <p className="text-slate-700 font-medium">等待转写完成</p>
                <p className="text-slate-500 mt-1">转写完成后可生成智能纪要</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
