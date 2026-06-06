import { useState } from 'react';
import {
  Users,
  UserPlus,
  Settings,
  Crown,
  MoreVertical,
  Mail,
  Clock,
  FileAudio,
  Sparkles,
} from 'lucide-react';

const mockMembers = [
  {
    id: '1',
    name: '张小明',
    email: 'zhangxiaoming@example.com',
    role: 'admin',
    avatar: 'ZX',
    avatarColor: 'from-amber-400 to-orange-500',
    joinDate: '2026-01-15',
  },
  {
    id: '2',
    name: '李华',
    email: 'lihua@example.com',
    role: 'member',
    avatar: 'LH',
    avatarColor: 'from-sky-400 to-cyan-500',
    joinDate: '2026-02-20',
  },
  {
    id: '3',
    name: '王芳',
    email: 'wangfang@example.com',
    role: 'member',
    avatar: 'WF',
    avatarColor: 'from-emerald-400 to-teal-500',
    joinDate: '2026-03-10',
  },
  {
    id: '4',
    name: '陈伟',
    email: 'chenwei@example.com',
    role: 'member',
    avatar: 'CW',
    avatarColor: 'from-rose-400 to-pink-500',
    joinDate: '2026-04-05',
  },
];

export function Team() {
  const [members] = useState(mockMembers);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">团队空间</h1>
        <p className="text-slate-500 mt-1">管理团队成员和使用配额</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          {
            icon: Users,
            label: '团队成员',
            value: '4 人',
            limit: '10 人',
            color: 'sky',
          },
          {
            icon: FileAudio,
            label: '本月转写时长',
            value: '8 小时',
            limit: '50 小时',
            color: 'emerald',
          },
          {
            icon: Sparkles,
            label: 'AI 纪要生成',
            value: '12 次',
            limit: '100 次',
            color: 'amber',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm"
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center bg-${stat.color}-100`}
              >
                <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
              </div>
              <span className="text-slate-600">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500 mt-1">配额: {stat.limit}</p>
            <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full bg-${stat.color}-500 rounded-full`}
                style={{ width: '30%' }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-slate-500" />
            成员列表
          </h3>
          <button className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium rounded-xl transition-colors">
            <UserPlus className="w-4 h-4" />
            邀请成员
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {members.map((member) => (
            <div
              key={member.id}
              className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 bg-gradient-to-br ${member.avatarColor} rounded-xl flex items-center justify-center text-white font-medium`}
                >
                  {member.avatar}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-slate-900">{member.name}</p>
                    {member.role === 'admin' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full">
                        <Crown className="w-3 h-3" />
                        管理员
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" />
                      {member.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      加入于 {member.joinDate}
                    </span>
                  </div>
                </div>
              </div>
              <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <MoreVertical className="w-5 h-5 text-slate-400" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-slate-500" />
          团队设置
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-slate-100">
            <div>
              <p className="font-medium text-slate-700">团队名称</p>
              <p className="text-sm text-slate-500">产品研发团队</p>
            </div>
            <button className="text-sky-600 hover:text-sky-700 text-sm font-medium">
              编辑
            </button>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="font-medium text-slate-700">默认语言</p>
              <p className="text-sm text-slate-500">中文 (简体)</p>
            </div>
            <button className="text-sky-600 hover:text-sky-700 text-sm font-medium">
              编辑
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
