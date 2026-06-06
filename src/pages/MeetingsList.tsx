import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  FileAudio,
  Calendar,
  Clock,
  Filter,
  ChevronDown,
  Search,
} from 'lucide-react';
import { api } from '../services/api';
import { useAppStore } from '../stores/appStore';
import { StatusBadge } from '../components/StatusBadge';
import type { Meeting } from '../types';

export function MeetingsList() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const { meetings, setMeetings, setLoading } = useAppStore();

  useEffect(() => {
    loadMeetings(searchParams.get('q') || '');
  }, [searchParams]);

  const loadMeetings = async (query?: string) => {
    setLoading(true);
    try {
      const result = await api.meetings.list(query);
      setMeetings(result.results);
    } catch (error) {
      console.error('Failed to load meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/meetings?q=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/meetings');
    }
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">会议库</h1>
          <p className="text-slate-500 mt-1">共 {meetings.length} 个会议记录</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-xl transition-colors">
            <Filter className="w-4 h-4" />
            筛选
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSearch} className="relative max-w-lg">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="搜索会议标题、关键词..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all"
        />
      </form>

      <div className="grid gap-4">
        {meetings.map((meeting: Meeting) => (
          <div
            key={meeting.id}
            onClick={() => navigate(`/meetings/${meeting.id}`)}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all cursor-pointer p-6"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-sky-400 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-sky-200">
                  <FileAudio className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-lg">
                    {meeting.title}
                  </h3>
                  <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(meeting.createdAt).toLocaleDateString('zh-CN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatDuration(meeting.durationSeconds)}
                    </span>
                  </div>
                </div>
              </div>
              <StatusBadge status={meeting.status} />
            </div>

            {meeting.status === 'completed' && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                    转写完成
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-sm">
                    <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                    纪要已生成
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {meetings.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-2xl flex items-center justify-center">
              <FileAudio className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-700 font-medium">暂无会议记录</p>
            <p className="text-slate-500 mt-1">上传第一个音频开始使用</p>
          </div>
        )}
      </div>
    </div>
  );
}
