import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  Mic,
  Clock,
  FileAudio,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { api } from '../services/api';
import { useAppStore } from '../stores/appStore';
import { StatusBadge } from '../components/StatusBadge';
import type { Meeting } from '../types';

export function Dashboard() {
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { meetings, setMeetings, setLoading } = useAppStore();

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('audio/')) {
        alert('请上传音频文件');
        return;
      }

      setIsUploading(true);
      setLoading(true);

      try {
        const meetingTitle = file.name.replace(/\.[^/.]+$/, '');
        const meeting = await api.meetings.create(meetingTitle);
        await api.meetings.upload(meeting.id, file.name, file.size);

        const { taskId } = await api.meetings.transcribe(meeting.id);

        pollTaskStatus(meeting.id, taskId);

        navigate(`/meetings/${meeting.id}`);
      } catch (error) {
        console.error('Upload failed:', error);
        alert('上传失败，请重试');
      } finally {
        setIsUploading(false);
        setLoading(false);
      }
    },
    [navigate, setLoading]
  );

  const pollTaskStatus = async (meetingId: string, taskId: string) => {
    const maxAttempts = 30;
    for (let i = 0; i < maxAttempts; i++) {
      try {
        const task = await api.meetings.getTask(taskId);
        if (task.status === 'completed' || task.status === 'failed') {
          const result = await api.meetings.get(meetingId);
          if (result.transcription?.status === 'completed') {
            await api.meetings.summarize(meetingId);
          }
          break;
        }
        await new Promise((r) => setTimeout(r, 2000));
      } catch {
        break;
      }
    }
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const recentMeetings = meetings.slice(0, 5);

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">欢迎回来 👋</h1>
          <p className="text-slate-500 mt-1">上传会议录音，开始智能转写与纪要生成</p>
        </div>
        <button
          onClick={() => navigate('/meetings')}
          className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
        >
          查看全部会议
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
          isDragging
            ? 'border-sky-500 bg-sky-50'
            : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
      >
        {isUploading ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-sky-100 rounded-2xl flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
            </div>
            <div>
              <p className="text-lg font-medium text-slate-700">正在处理中...</p>
              <p className="text-sm text-slate-500">音频上传后将自动开始转写</p>
            </div>
          </div>
        ) : (
          <>
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-sky-400 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg shadow-sky-200">
              <Upload className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">
              拖拽音频文件到此处上传
            </h3>
            <p className="text-slate-500 mb-6">
              支持 MP3、WAV、M4A、AAC 等格式，单文件最大 500MB
            </p>
            <div className="flex items-center justify-center gap-4">
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleFileInput}
                  className="hidden"
                />
                <span className="inline-flex items-center gap-2 px-6 py-3 bg-sky-500 hover:bg-sky-600 text-white font-medium rounded-xl transition-colors shadow-lg shadow-sky-200">
                  <FileAudio className="w-5 h-5" />
                  选择文件
                </span>
              </label>
              <button className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 font-medium rounded-xl transition-colors">
                <Mic className="w-5 h-5" />
                开始录制
              </button>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          {
            icon: FileAudio,
            label: '本月转写',
            value: '12 次',
            change: '+23%',
            color: 'sky',
          },
          {
            icon: Clock,
            label: '总时长',
            value: '8 小时',
            change: '+15%',
            color: 'emerald',
          },
          {
            icon: Sparkles,
            label: '生成纪要',
            value: '8 份',
            change: '+30%',
            color: 'amber',
          },
          {
            icon: CheckCircle2,
            label: '完成率',
            value: '95%',
            change: '+5%',
            color: 'rose',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center bg-${stat.color}-100`}
              >
                <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
              </div>
              <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                {stat.change}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-sm text-slate-500 mt-1">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">最近任务</h3>
        </div>
        {recentMeetings.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {recentMeetings.map((meeting: Meeting) => (
              <div
                key={meeting.id}
                onClick={() => navigate(`/meetings/${meeting.id}`)}
                className="px-6 py-4 hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                    <FileAudio className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{meeting.title}</p>
                    <p className="text-sm text-slate-500">
                      {formatDuration(meeting.durationSeconds)} ·{' '}
                      {new Date(meeting.createdAt).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                </div>
                <StatusBadge status={meeting.status} />
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-2xl flex items-center justify-center">
              <FileAudio className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500">暂无会议记录，上传第一个音频开始使用</p>
          </div>
        )}
      </div>
    </div>
  );
}
