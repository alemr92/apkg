import { useState } from 'react';
import { HardDrive, Server, Activity, CheckCircle2, Cpu, RefreshCw } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

interface InfraItem {
  name: string;
  role: string;
  status: 'operational' | 'degraded' | 'offline';
  cpu: number;
  memory: string;
  metrics: { label: string; value: string }[];
  accent: string;
}

const INFRA_ITEMS: InfraItem[] = [
  {
    name: 'Spring Cloud Gateway API',
    role: 'API Gateway & Load Balancer',
    status: 'operational',
    cpu: 14,
    memory: '184 MB / 512 MB',
    accent: 'var(--violet)',
    metrics: [
      { label: 'Active Instances', value: '2' },
      { label: 'Req Rate', value: '342 req/s' },
      { label: 'Latency', value: '14 ms' },
    ],
  },
  {
    name: 'PostgreSQL Relational DB',
    role: 'Primary User & Auth Database',
    status: 'operational',
    cpu: 28,
    memory: '1.4 GB / 4 GB',
    accent: 'var(--sky)',
    metrics: [
      { label: 'Active Connections', value: '42' },
      { label: 'Slow Queries', value: '0' },
      { label: 'Read/Write Latency', value: '2 ms' },
    ],
  },
  {
    name: 'MongoDB Document Store',
    role: 'NoSQL Order Record DB',
    status: 'operational',
    cpu: 18,
    memory: '2.1 GB / 8 GB',
    accent: 'var(--teal)',
    metrics: [
      { label: 'Replica Sets', value: '3 Active' },
      { label: 'Total Docs', value: '184.2k' },
      { label: 'Query Rate', value: '88 op/s' },
    ],
  },
  {
    name: 'Apache Kafka Event Bus',
    role: 'Asynchronous Event Broker',
    status: 'operational',
    cpu: 9,
    memory: '2.5 GB / 8 GB',
    accent: 'var(--amber)',
    metrics: [
      { label: 'Brokers Active', value: '3' },
      { label: 'Zookeeper Status', value: 'Online' },
      { label: 'Consumer Lag', value: '0 ms' },
    ],
  },
  {
    name: 'Redis Method & Session Cache',
    role: 'In-Memory Cache & Key-Value DB',
    status: 'operational',
    cpu: 4,
    memory: '92 MB / 1 GB',
    accent: 'var(--emerald)',
    metrics: [
      { label: 'Hit Rate', value: '99.8%' },
      { label: 'Ops Rate', value: '1.8k ops/s' },
      { label: 'Evictions', value: '0' },
    ],
  },
];

export function InfrastructureView() {
  const { t } = useTranslation();
  const [managing, setManaging] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const handleManage = async () => {
    setManaging(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setManaging(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2.5" style={{ color: 'var(--foreground)' }}>
            <HardDrive className="h-6 w-6 text-[var(--violet)]" />
            <span>{t.get('infrastructureView.title', 'Infrastructure & Services Stack')}</span>
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--muted-foreground)' }}>
            {t.get('infrastructureView.subtitle', 'Deployment status, load balancers, caching clusters, event streams, and relational data nodes.')}
          </p>
        </div>
      </div>

      {/* Grid of Nodes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4">
        {INFRA_ITEMS.map((item) => (
          <div 
            key={item.name} 
            className="rounded-xl border p-5 flex flex-col justify-between gap-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            {/* Title / Role */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-bold truncate" style={{ color: 'var(--foreground)' }}>{item.name}</h3>
                <p className="text-xs font-semibold truncate mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{item.role}</p>
              </div>
              <span className="flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full" style={{
                backgroundColor: 'color-mix(in oklch, var(--emerald) 12%, transparent)',
                color: 'var(--emerald)'
              }}>
                <CheckCircle2 className="h-3 w-3" />
                <span>{t.get('infrastructureView.operational', 'OPERATIONAL')}</span>
              </span>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-3 gap-2 py-2">
              {item.metrics.map((m) => (
                <div 
                  key={m.label} 
                  className="rounded-lg p-2.5 border"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
                >
                  <p className="text-[9px] font-bold uppercase tracking-wider truncate" style={{ color: 'var(--muted-foreground)' }}>{m.label}</p>
                  <p className="text-xs font-black truncate mt-1 text-[var(--foreground)]">{m.value}</p>
                </div>
              ))}
            </div>

            {/* Performance Meters */}
            <div className="space-y-2.5 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
              {/* CPU */}
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className="flex items-center gap-1" style={{ color: 'var(--muted-foreground)' }}>
                    <Cpu className="h-3.5 w-3.5" />
                    <span>{t.get('infrastructureView.cpuLoad', 'CPU Core Load')}</span>
                  </span>
                  <span style={{ color: 'var(--foreground)' }}>{item.cpu}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full" style={{ background: 'var(--surface-muted)' }}>
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${item.cpu}%`, background: item.accent }}
                  />
                </div>
              </div>

              {/* Memory */}
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className="flex items-center gap-1" style={{ color: 'var(--muted-foreground)' }}>
                    <Activity className="h-3.5 w-3.5" />
                    <span>{t.get('infrastructureView.memoryUsage', 'Memory Usage')}</span>
                  </span>
                  <span style={{ color: 'var(--foreground)' }}>{item.memory.split(' / ')[0]}</span>
                </div>
                <div className="h-1.5 w-full rounded-full" style={{ background: 'var(--surface-muted)' }}>
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: '45%', background: item.accent }} // Mock percentage
                  />
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* DevOps Health Card */}
        <div 
          className="rounded-xl border p-5 flex flex-col justify-between gap-4 border-dashed"
          style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl flex-shrink-0" style={{ backgroundColor: 'color-mix(in oklch, var(--violet) 10%, transparent)' }}>
              <Server className="h-6 w-6" style={{ color: 'var(--violet)' }} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--foreground)]">{t.get('infrastructureView.devopsConnection', 'DevOps Server Connection')}</h3>
              <p className="text-xs leading-relaxed mt-1" style={{ color: 'var(--muted-foreground)' }}>
                {t.get('infrastructureView.devopsDesc', 'Connection with local docker containers is active. Analysis updates automatically when code compiles.')}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 mt-2">
            <span className="text-[10px] font-semibold flex items-center gap-1" style={{ color: 'var(--muted-foreground)' }}>
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              <span>{t.get('infrastructureView.checkingClusters', 'Checking clusters...')}</span>
            </span>
            <button 
              onClick={handleManage}
              disabled={managing}
              className="btn-secondary py-2 px-4 text-xs font-bold shadow-sm disabled:opacity-50"
            >
              {managing ? 'Connecting...' : t.get('infrastructureView.manageClusters', 'Manage Clusters')}
            </button>
          </div>
        </div>
      </div>

      {showToast && (
        <div className="fixed bottom-6 right-6 z-[9999] p-4 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-300"
          style={{
            background: 'rgba(99, 102, 241, 0.95)',
            borderColor: 'rgba(255, 255, 255, 0.2)',
            color: '#fff',
            animation: 'slideUp 0.3s ease-out',
          }}>
          <span className="text-sm font-semibold">Successfully connected to Kubernetes clusters config! All systems green.</span>
        </div>
      )}
    </div>
  );
}
