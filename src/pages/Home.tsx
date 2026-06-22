import { TrainFront, Rocket, Cpu, Gauge, Network, ArrowRight } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const features = [
    { icon: Rocket, title: '智能调度', desc: 'AI 辅助决策，优化列车运行计划，提升调度效率', color: 'from-cyan-500 to-cyan-600' },
    { icon: Cpu, title: '实时监控', desc: '全链路数据感知，实时掌握全线列车运行状态', color: 'from-rail-500 to-rail-600' },
    { icon: Gauge, title: '高效运营', desc: '数据驱动管理，助力客运服务提质增效', color: 'from-emerald-500 to-emerald-600' },
    { icon: Network, title: '互联互通', desc: '多系统协同联动，构建智慧客运生态体系', color: 'from-amber-500 to-amber-600' },
  ];

  return (
    <div className="h-full flex flex-col items-center justify-center p-8">
      <div className="text-center max-w-3xl">
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rail-500 to-rail-700 flex items-center justify-center shadow-glow-rail">
            <TrainFront className="w-10 h-10 text-white" />
          </div>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-wide">
          欢迎使用
          <br />
          <span className="text-gradient-rail glow-text">高铁智慧客运与调度管理平台</span>
        </h1>

        <p className="text-dark-200 text-lg mb-2">
          {user ? `您好，${user.realName}` : ''}
        </p>
        <p className="text-dark-300 text-base mb-10 leading-relaxed">
          融合人工智能、大数据、物联网技术，为高速铁路客运服务与调度指挥提供一体化智能解决方案
        </p>

        <div className="flex items-center justify-center gap-4 mb-12">
          <Button
            size="lg"
            className="bg-gradient-rail hover:shadow-glow-rail px-8"
            leftIcon={<ArrowRight className="w-5 h-5" />}
            onClick={() => navigate('/dashboard')}
          >
            进入指挥大屏
          </Button>
          <Button
            size="lg"
            variant="secondary"
            className="px-8"
            onClick={() => navigate('/tickets')}
          >
            票务管理
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 w-full max-w-6xl">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card
              key={feature.title}
              className="p-6 hover:border-cyan-500/30 hover:shadow-glow-cyan transition-all duration-300 hover:-translate-y-1 cursor-pointer"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-white font-semibold text-lg mb-2">{feature.title}</div>
              <div className="text-dark-300 text-sm leading-relaxed">{feature.desc}</div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
