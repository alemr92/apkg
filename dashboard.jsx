import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Area,
  AreaChart,
} from 'recharts';
import {
  Bars3Icon,
  BellIcon,
  ChartBarIcon,
  CircleStackIcon,
  CodeBracketIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  SunIcon,
  ViewColumnsIcon,
  ArrowsRightLeftIcon,
  Cog6ToothIcon,
  DocumentArrowDownIcon,
  ShareIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const COLORS = {
  primary: '#4f46e5',
  accent: '#fbbf24',
  success: '#10b981',
  warning: '#f97316',
  danger: '#ef4444',
  gray: '#6b7280',
  indigoSoft: '#eef2ff',
  amberSoft: '#fef3c7',
  slate900: '#0f172a',
  slate800: '#1e293b',
  slate700: '#334155',
  slate600: '#475569',
  slate500: '#64748b',
  slate200: '#e2e8f0',
  slate100: '#f1f5f9',
  slate50: '#f8fafc',
  white: '#ffffff',
};

const DEFAULT_FILTERS = {
  query: '',
  type: 'all',
  httpMethod: 'all',
};

const mockModel = {
  project_name: 'Spring Basic',
  statistics: {
    total_files: 48,
    endpoints: 12,
    relations: 38,
    methods: 86,
    confidence: 91,
    maintainability: 88,
    testability: 84,
    documentation: 79,
  },
  entities: {
    controllers: [
      {
        name: 'UserController',
        annotation: '@RestController',
        basePath: '/api/users',
        confidence: 96,
        file: 'src/main/java/com/acme/user/UserController.java',
        line: 17,
        methods: [
          {
            name: 'getUserById',
            httpMethod: 'GET',
            path: '/{id}',
            params: ['Long id (path)', 'String token (header)'],
            returnType: 'UserDTO { id, name, email, role }',
            security: 'USER role required',
            throwsList: ['UserNotFoundException (404)', 'InvalidTokenException (401)'],
            description: 'Retrieves user by ID. Cached for 1 hour.',
            calls: ['userService.findById()', 'logger.info()'],
            annotations: ['@GetMapping', '@PreAuthorize'],
          },
          {
            name: 'createUser',
            httpMethod: 'POST',
            path: '/',
            params: ['CreateUserRequest body'],
            returnType: 'UserDTO',
            security: 'ADMIN role required',
            throwsList: ['ValidationException (400)'],
            description: 'Creates a new user and emits audit events.',
            calls: ['userService.create()', 'auditService.publish()'],
            annotations: ['@PostMapping', '@Valid'],
          },
        ],
        relations: ['Calls UserService', 'Uses UserMapper'],
      },
      {
        name: 'OrderController',
        annotation: '@RestController',
        basePath: '/api/orders',
        confidence: 89,
        file: 'src/main/java/com/acme/order/OrderController.java',
        line: 14,
        methods: [
          {
            name: 'listOrders',
            httpMethod: 'GET',
            path: '/',
            params: ['Pageable pageable'],
            returnType: 'Page<OrderDTO>',
            security: 'USER role required',
            throwsList: [],
            description: 'Lists recent orders with server-side pagination.',
            calls: ['orderService.list()'],
            annotations: ['@GetMapping'],
          },
        ],
        relations: ['Calls OrderService'],
      },
    ],
    services: [
      {
        name: 'UserService',
        annotation: '@Service',
        confidence: 94,
        file: 'src/main/java/com/acme/user/UserService.java',
        line: 21,
        transactional: true,
        dependencies: ['UserRepository', 'UserMapper', 'AuditService'],
        usedBy: ['UserController', 'AdminController'],
        methods: [
          {
            name: 'findById',
            signature: 'public UserDTO findById(Long id)',
            description: 'Loads the user and maps it to a DTO.',
            params: ['Long id'],
            returnType: 'UserDTO',
            throwsList: ['UserNotFoundException'],
            annotations: ['@Transactional(readOnly = true)', '@Cacheable("users")'],
            calls: ['userRepository.findById()', 'userMapper.toDto()'],
          },
          {
            name: 'create',
            signature: 'public UserDTO create(CreateUserRequest request)',
            description: 'Validates, persists and publishes an audit event.',
            params: ['CreateUserRequest request'],
            returnType: 'UserDTO',
            throwsList: ['ValidationException'],
            annotations: ['@Transactional'],
            calls: ['userRepository.save()', 'auditService.publish()'],
          },
        ],
      },
      {
        name: 'OrderService',
        annotation: '@Service',
        confidence: 87,
        file: 'src/main/java/com/acme/order/OrderService.java',
        line: 19,
        transactional: true,
        dependencies: ['OrderRepository', 'OrderMapper'],
        usedBy: ['OrderController'],
        methods: [
          {
            name: 'list',
            signature: 'public Page<OrderDTO> list(Pageable pageable)',
            description: 'Returns paginated orders sorted by recency.',
            params: ['Pageable pageable'],
            returnType: 'Page<OrderDTO>',
            throwsList: [],
            annotations: ['@Transactional(readOnly = true)'],
            calls: ['orderRepository.findAll()', 'orderMapper.toDto()'],
          },
        ],
      },
    ],
    repositories: [
      {
        name: 'UserRepository',
        annotation: '@Repository',
        entity: 'User',
        confidence: 93,
        file: 'src/main/java/com/acme/user/UserRepository.java',
        line: 11,
        customMethods: ['findByEmail', 'existsByEmail'],
        indices: ['idx_users_email', 'idx_users_status'],
        relations: ['Extends JpaRepository<User, Long>', 'Used by UserService'],
      },
      {
        name: 'OrderRepository',
        annotation: '@Repository',
        entity: 'Order',
        confidence: 85,
        file: 'src/main/java/com/acme/order/OrderRepository.java',
        line: 10,
        customMethods: ['findRecentOrders'],
        indices: ['idx_orders_created_at'],
        relations: ['Extends JpaRepository<Order, Long>', 'Used by OrderService'],
      },
    ],
    dtos: [
      {
        name: 'UserDTO',
        confidence: 98,
        file: 'src/main/java/com/acme/user/dto/UserDTO.java',
        line: 8,
        fields: [
          { name: 'id', type: 'Long' },
          { name: 'name', type: 'String' },
          { name: 'email', type: 'String' },
          { name: 'role', type: 'String' },
        ],
        usedIn: ['UserController', 'UserService'],
        mapping: 'User <-> UserDTO',
      },
      {
        name: 'OrderDTO',
        confidence: 90,
        file: 'src/main/java/com/acme/order/dto/OrderDTO.java',
        line: 7,
        fields: [
          { name: 'id', type: 'Long' },
          { name: 'total', type: 'BigDecimal' },
          { name: 'status', type: 'String' },
        ],
        usedIn: ['OrderController', 'OrderService'],
        mapping: 'Order <-> OrderDTO',
      },
    ],
    relations: {
      calls: [
        { from: 'UserController', to: 'UserService' },
        { from: 'OrderController', to: 'OrderService' },
        { from: 'UserService', to: 'UserRepository' },
        { from: 'OrderService', to: 'OrderRepository' },
      ],
      dependencies: [
        { from: 'UserService', to: 'AuditService' },
        { from: 'UserController', to: 'UserMapper' },
        { from: 'OrderService', to: 'OrderMapper' },
      ],
    },
  },
};

function cx(...classes) {
  return classes.filter(Boolean).join(' ');
}

function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function scoreTone(value) {
  if (value >= 90) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
  if (value >= 75) return 'text-amber-600 bg-amber-50 border-amber-200';
  return 'text-red-600 bg-red-50 border-red-200';
}

function complexityTone(level) {
  if (level === 'simple') return 'text-emerald-700 bg-emerald-50 border-emerald-200';
  if (level === 'medium') return 'text-amber-700 bg-amber-50 border-amber-200';
  return 'text-red-700 bg-red-50 border-red-200';
}

function componentComplexityScore(entity) {
  const methodCount = entity.methods?.length ?? entity.customMethods?.length ?? entity.fields?.length ?? 0;
  if (methodCount <= 2) return { label: 'simple', tone: complexityTone('simple') };
  if (methodCount <= 5) return { label: 'medium', tone: complexityTone('medium') };
  return { label: 'complex', tone: complexityTone('complex') };
}

function useDashboardState() {
  const [theme, setTheme] = useState('light');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  return {
    theme,
    setTheme,
    drawerOpen,
    setDrawerOpen,
    activeSection,
    setActiveSection,
    filters,
    setFilters,
    selectedComponent,
    setSelectedComponent,
    selectedMethod,
    setSelectedMethod,
    searchOpen,
    setSearchOpen,
  };
}

export function MainLayout({ model = mockModel }) {
  const state = useDashboardState();
  const palette = state.theme === 'dark' ? darkPalette : lightPalette;

  return (
    <div className={cx('min-h-screen font-sans transition-colors duration-200', palette.bg)}>
      <aside className={cx('fixed inset-y-0 left-0 z-30 w-72 border-r shadow-sm transition-transform md:translate-x-0', palette.sidebar, state.drawerOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0')}>
        <Sidebar model={model} state={state} />
      </aside>

      <div className="md:pl-72">
        <Header model={model} state={state} palette={palette} />
        <main className="mx-auto flex max-w-[1600px] flex-col gap-6 p-4 sm:p-6 lg:p-8">
          <DashboardHome model={model} state={state} palette={palette} />
          <ChartsSection model={model} palette={palette} />
          <DashboardSections model={model} state={state} palette={palette} />
          <ExportSection model={model} palette={palette} />
        </main>
      </div>

      {state.selectedMethod ? (
        <MethodDetailModal method={state.selectedMethod} onClose={() => state.setSelectedMethod(null)} palette={palette} />
      ) : null}
    </div>
  );
}

function Sidebar({ model, state }) {
  const sections = [
    { id: 'home', label: 'Dashboard', icon: ViewColumnsIcon },
    { id: 'controllers', label: 'Controllers', icon: CodeBracketIcon },
    { id: 'services', label: 'Services', icon: CircleStackIcon },
    { id: 'repositories', label: 'Repositories', icon: ArrowsRightLeftIcon },
    { id: 'dtos', label: 'DTOs', icon: Cog6ToothIcon },
  ];

  return (
    <div className="flex h-full flex-col bg-white/95 backdrop-blur dark:bg-slate-950/90">
      <div className="border-b px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <ChartBarIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">APKG Studio</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Tabler-style Java analysis dashboard</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {sections.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => state.setActiveSection(id)}
            className={cx(
              'flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition',
              state.activeSection === id
                ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80'
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="border-t p-4">
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4 dark:border-indigo-500/20 dark:bg-indigo-500/10">
          <p className="text-xs uppercase tracking-[0.2em] text-indigo-500">Project</p>
          <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{model.project_name}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{pluralize(model.statistics.total_files, 'file')} detectados</p>
        </div>
      </div>
    </div>
  );
}

function Header({ model, state, palette }) {
  return (
    <header className={cx('sticky top-0 z-20 border-b backdrop-blur', palette.header)}>
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm md:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" onClick={() => state.setDrawerOpen(!state.drawerOpen)}>
          <Bars3Icon className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" />
          <input
            value={state.filters.query}
            onChange={(event) => state.setFilters({ ...state.filters, query: event.target.value })}
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400 dark:text-slate-100"
            placeholder="Search controllers, services, methods, routes..."
          />
        </div>

        <button
          onClick={() => state.setTheme(state.theme === 'dark' ? 'light' : 'dark')}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          {state.theme === 'dark' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
        </button>

        <button className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
          <BellIcon className="h-5 w-5" />
          APKG User
        </button>
      </div>
    </header>
  );
}

function DashboardHome({ model, palette }) {
  const stats = model.statistics;
  const kpis = [
    { label: 'Controllers', value: model.entities.controllers.length, hint: 'REST surface', accent: COLORS.primary },
    { label: 'Services', value: model.entities.services.length, hint: 'Business logic', accent: COLORS.accent },
    { label: 'Repositories', value: model.entities.repositories.length, hint: 'Persistence layer', accent: COLORS.success },
    { label: 'Endpoints', value: stats.endpoints, hint: 'API routes', accent: COLORS.warning },
  ];

  return (
    <section className="space-y-6">
      <div className={cx('rounded-3xl border p-6 shadow-sm', palette.surface)}>
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">
              <ChartBarIcon className="h-4 w-4" />
              Java analysis platform
            </span>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl">{model.project_name}</h1>
              <p className="mt-2 max-w-3xl text-sm text-slate-500 dark:text-slate-300">
                Executive overview, structure, dependencias, complejidad, confianza y exportes listos para producción.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {kpis.map((item) => (
              <StatCard key={item.label} {...item} />
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Distribución por tipo" subtitle="Controllers vs Services vs Repositories">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={pieData(model)} dataKey="value" nameKey="name" innerRadius={72} outerRadius={110} paddingAngle={4}>
                {pieData(model).map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Métodos por componente" subtitle="Bar chart para densidad funcional">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData(model)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fill: '#64748b' }} />
              <YAxis tick={{ fill: '#64748b' }} />
              <Tooltip />
              <Bar dataKey="value" radius={[10, 10, 0, 0]} fill={COLORS.primary} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Confianza por entidad" subtitle="Line chart con lectura progresiva">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineData(model)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fill: '#64748b' }} />
              <YAxis domain={[70, 100]} tick={{ fill: '#64748b' }} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke={COLORS.accent} strokeWidth={3} dot={{ r: 4, fill: COLORS.primary }} />
            </LineChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Top 10 componentes más complejos" subtitle="Heatmap-style scoring for prioritization">
          <ComplexityTable model={model} />
        </Panel>
        <Panel title="Mini diagramas de flujos principales" subtitle="Mermaid-ready or visual connectors">
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <FlowPill text="Controller -> Service -> Repository" />
            <FlowPill text="DTO mapping -> Response shaping" />
            <FlowPill text="Transaction boundary -> persistence" />
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
              <pre className="overflow-x-auto text-xs leading-6 text-slate-600 dark:text-slate-200">
{`graph LR
  Controller --> Service
  Service --> Repository
  Service --> DTO
  Repository --> Entity`}
              </pre>
            </div>
          </div>
        </Panel>
      </div>
    </section>
  );
}

function DashboardSections({ model, state }) {
  const section = state.activeSection;
  const filtered = useMemo(() => filterComponents(model, state.filters), [model, state.filters]);

  return (
    <section className="grid gap-6 xl:grid-cols-[280px_1fr]">
      <div className="rounded-3xl border bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Global filters</h2>
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
            live
          </span>
        </div>
        <FilterBlock state={state} />
      </div>

      <div className="space-y-6">
        <SectionToolbar state={state} />
        {section === 'home' || section === 'controllers' ? <ControllersSection model={model} filtered={filtered.controllers} state={state} /> : null}
        {section === 'home' || section === 'services' ? <ServicesSection model={model} filtered={filtered.services} state={state} /> : null}
        {section === 'home' || section === 'repositories' ? <RepositoriesSection model={model} filtered={filtered.repositories} state={state} /> : null}
        {section === 'home' || section === 'dtos' ? <DTOsSection model={model} filtered={filtered.dtos} state={state} /> : null}
      </div>
    </section>
  );
}

function ControllersSection({ model, filtered, state }) {
  return (
    <Panel title="Controllers Tab" subtitle="Tabla, cards, filtros y método detallado">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchChip icon={MagnifyingGlassIcon} text={state.filters.query || 'All names'} />
        <SearchChip icon={ArrowsRightLeftIcon} text={state.filters.httpMethod === 'all' ? 'All HTTP methods' : state.filters.httpMethod} />
      </div>
      <ComponentTable
        headers={['Nombre', 'Métodos', 'Endpoints', 'Confianza']}
        rows={filtered.map((controller) => ({
          cells: [
            controller.name,
            controller.methods.length,
            controller.methods.filter((method) => method.httpMethod).length,
            <ConfidenceBadge key={controller.name} value={controller.confidence} />,
          ],
          onClick: () => state.setSelectedComponent({ kind: 'controller', item: controller }),
        }))}
      />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {filtered.map((controller) => (
          <ExpandableCard key={controller.name} title={controller.name} subtitle={`${controller.annotation} · ${controller.basePath}`}>
            <DetailList label="Archivo" value={controller.file} />
            <DetailList label="Línea" value={controller.line} />
            <DetailList label="Relaciones" value={controller.relations.join(' · ')} />
            <div className="mt-4 space-y-3">
              {controller.methods.map((method) => (
                <MethodPanel key={method.name} method={method} onOpen={() => state.setSelectedMethod(method)} />
              ))}
            </div>
          </ExpandableCard>
        ))}
      </div>
    </Panel>
  );
}

function ServicesSection({ model, filtered, state }) {
  return (
    <Panel title="Services Tab" subtitle="Transacciones, dependencias y quién lo usa">
      <ComponentTable
        headers={['Nombre', 'Métodos', 'Dependencias', 'Usado por']}
        rows={filtered.map((service) => ({
          cells: [
            service.name,
            service.methods.length,
            service.dependencies.length,
            service.usedBy.join(', '),
          ],
          onClick: () => state.setSelectedComponent({ kind: 'service', item: service }),
        }))}
      />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {filtered.map((service) => (
          <ExpandableCard key={service.name} title={service.name} subtitle={`${service.annotation} · ${service.transactional ? 'Transactional' : 'Non-transactional'}`}>
            <DetailList label="Archivo" value={service.file} />
            <DetailList label="Dependencias inyectadas" value={service.dependencies.join(', ')} />
            <DetailList label="Usado por" value={service.usedBy.join(', ')} />
            <div className="mt-4 space-y-3">
              {service.methods.map((method) => (
                <MethodPanel key={method.name} method={method} onOpen={() => state.setSelectedMethod(method)} />
              ))}
            </div>
          </ExpandableCard>
        ))}
      </div>
    </Panel>
  );
}

function RepositoriesSection({ model, filtered, state }) {
  return (
    <Panel title="Repositories Tab" subtitle="JpaRepository, queries, índices y entidad asociada">
      <ComponentTable
        headers={['Nombre', 'Entity', 'Custom Methods']}
        rows={filtered.map((repo) => ({
          cells: [repo.name, repo.entity, repo.customMethods.join(', ')],
          onClick: () => state.setSelectedComponent({ kind: 'repository', item: repo }),
        }))}
      />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {filtered.map((repo) => (
          <ExpandableCard key={repo.name} title={repo.name} subtitle={`${repo.annotation} · ${repo.entity}`}>
            <DetailList label="JpaRepository" value={`JpaRepository<${repo.entity}, ID>`} />
            <DetailList label="Custom query methods" value={repo.customMethods.join(', ')} />
            <DetailList label="Indices" value={repo.indices.join(', ')} />
            <DetailList label="Relaciones" value={repo.relations.join(' · ')} />
            <EntityDiagram repo={repo} />
          </ExpandableCard>
        ))}
      </div>
    </Panel>
  );
}

function DTOsSection({ model, filtered, state }) {
  return (
    <Panel title="DTOs Tab" subtitle="Campos, usados en, y mapping visual">
      <ComponentTable
        headers={['Nombre', 'Campos', 'Usado en']}
        rows={filtered.map((dto) => ({
          cells: [dto.name, dto.fields.length, dto.usedIn.join(', ')],
          onClick: () => state.setSelectedComponent({ kind: 'dto', item: dto }),
        }))}
      />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {filtered.map((dto) => (
          <ExpandableCard key={dto.name} title={dto.name} subtitle={`${dto.file} · line ${dto.line}`}>
            <DetailList label="Campos" value={dto.fields.map((field) => `${field.name}: ${field.type}`).join(' | ')} />
            <DetailList label="Usado en" value={dto.usedIn.join(', ')} />
            <DetailList label="Mapping" value={dto.mapping} />
            <FieldCardGrid fields={dto.fields} />
          </ExpandableCard>
        ))}
      </div>
    </Panel>
  );
}

function ChartsSection({ model, palette }) {
  return (
    <section className="grid gap-6 xl:grid-cols-2">
      <Panel title="Statistics overview" subtitle="Extra metrics and technology stack">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['Files', model.statistics.total_files],
            ['Relations', model.statistics.relations],
            ['Methods', model.statistics.methods],
            ['Confidence', `${model.statistics.confidence}%`],
          ].map(([label, value]) => (
            <MiniStat key={label} label={label} value={value} />
          ))}
        </div>
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
          <div className="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-300">
            {['React', 'Tailwind', 'Recharts', 'Mermaid', 'Zustand', 'Tanstack Query', 'Shadcn/ui'].map((tech) => (
              <span key={tech} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </Panel>
      <Panel title="Line / area analytics" subtitle="Confidence trend and maintainability profile">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={trendData(model)}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fill: '#64748b' }} />
            <YAxis tick={{ fill: '#64748b' }} />
            <Tooltip />
            <Area type="monotone" dataKey="confidence" stroke={COLORS.primary} fill={COLORS.indigoSoft} />
            <Line type="monotone" dataKey="maintainability" stroke={COLORS.accent} strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </Panel>
      <Panel title="Radar comparison" subtitle="Testability, documentation, maintainability">
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={radarData(model)}>
            <PolarGrid />
            <PolarAngleAxis dataKey="subject" />
            <PolarRadiusAxis angle={30} domain={[0, 100]} />
            <Radar dataKey="A" stroke={COLORS.primary} fill={COLORS.primary} fillOpacity={0.25} />
            <Radar dataKey="B" stroke={COLORS.accent} fill={COLORS.accent} fillOpacity={0.2} />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </Panel>
      <Panel title="Mermaid network" subtitle="Embedded dependencies diagram">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
          <pre className="text-xs leading-6 text-slate-600 dark:text-slate-200">
{`flowchart LR
  UserController --> UserService
  UserService --> UserRepository
  UserController --> UserDTO
  UserService --> UserDTO`}
          </pre>
        </div>
      </Panel>
    </section>
  );
}

function ExportSection({ model }) {
  return (
    <section className="grid gap-4 md:grid-cols-3">
      <ExportButton icon={DocumentArrowDownIcon} label="Generate Report" description="PDF with all analysis sections" />
      <ExportButton icon={CodeBracketIcon} label="Export Data" description="JSON with full component structure" />
      <ExportButton icon={ShareIcon} label="Share" description="Copy link to a specific section" />
    </section>
  );
}

function MethodDetailModal({ method, onClose, palette }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className={cx('w-full max-w-4xl overflow-hidden rounded-3xl border shadow-2xl', palette.surface)}>
        <div className="flex items-start justify-between border-b border-slate-200 p-5 dark:border-slate-800">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-indigo-500">Method detail</p>
            <h3 className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">📌 {method.name}</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">📝 {method.description}</p>
          </div>
          <button onClick={onClose} className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="grid gap-4 p-5 lg:grid-cols-2">
          <DetailBlock title="General info">
            <DetailList label="Nombre" value={method.name} />
            <DetailList label="Tipo" value={method.httpMethod || method.signature?.split(' ')[0] || 'METHOD'} />
            <DetailList label="Path / signature" value={method.path || method.signature} />
            <DetailList label="Seguridad" value={method.security || 'None'} />
          </DetailBlock>
          <DetailBlock title="Execution details">
            <DetailList label="Parámetros" value={method.params?.join(' | ') || '—'} />
            <DetailList label="Return" value={method.returnType || 'void'} />
            <DetailList label="Exceptions" value={method.throwsList?.join(', ') || '—'} />
            <DetailList label="Annotations" value={method.annotations?.join(', ') || '—'} />
          </DetailBlock>
          <DetailBlock title="Relations">
            <DetailList label="Calls" value={method.calls?.join(', ') || '—'} />
          </DetailBlock>
          <DetailBlock title="Technical notes">
            <DetailList label="Source" value="src/main/java/..." />
            <DetailList label="Javadoc" value="If available, show here" />
            <DetailList label="Last modified" value="From metadata when present" />
          </DetailBlock>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, subtitle, children }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

function StatCard({ label, value, hint, accent }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">{label}</p>
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
      </div>
      <p className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
    </div>
  );
}

function SearchChip({ icon: Icon, text }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
      <Icon className="h-4 w-4" />
      {text}
    </span>
  );
}

function ExpandableCard({ title, subtitle, children }) {
  return (
    <details className="group rounded-2xl border border-slate-200 bg-slate-50 p-4 open:bg-white dark:border-slate-800 dark:bg-slate-950/40">
      <summary className="cursor-pointer list-none">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600 group-open:bg-amber-50 group-open:text-amber-600">Expand</span>
        </div>
      </summary>
      <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">{children}</div>
    </details>
  );
}

function DetailList({ label, value }) {
  return (
    <div className="mb-2 flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-4">
      <span className="w-44 shrink-0 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</span>
      <span className="text-sm text-slate-700 dark:text-slate-200">{value}</span>
    </div>
  );
}

function DetailBlock({ title, children }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
      <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">{title}</h4>
      {children}
    </div>
  );
}

function ComponentTable({ headers, rows }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
        <thead className="bg-slate-50 dark:bg-slate-950/50">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
          {rows.map((row, index) => (
            <tr key={index} onClick={row.onClick} className="cursor-pointer transition hover:bg-indigo-50/50 dark:hover:bg-slate-800/80">
              {row.cells.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ConfidenceBadge({ value }) {
  return (
    <span className={cx('inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold', scoreTone(value))}>{value}%</span>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

function FlowPill({ text }) {
  return <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">{text}</div>;
}

function EntityDiagram({ repo }) {
  return (
    <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
      <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
        <span>Entity diagram</span>
        <span>{repo.entity}</span>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 text-center text-xs text-slate-600 dark:text-slate-300">
        <span className="rounded-full bg-indigo-50 px-3 py-2 text-indigo-700">{repo.name}</span>
        <span>-></span>
        <span className="rounded-full bg-amber-50 px-3 py-2 text-amber-700">{repo.entity}</span>
      </div>
    </div>
  );
}

function FieldCardGrid({ fields }) {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {fields.map((field) => (
        <div key={field.name} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{field.name}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{field.type}</p>
        </div>
      ))}
    </div>
  );
}

function MethodPanel({ method, onOpen }) {
  return (
    <button onClick={onOpen} className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{method.name}</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{method.description}</p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">{method.httpMethod || 'METHOD'}</span>
      </div>
      <div className="mt-3 grid gap-2 text-xs text-slate-500 sm:grid-cols-2 dark:text-slate-400">
        <span>{method.signature || method.path}</span>
        <span>{method.returnType}</span>
      </div>
    </button>
  );
}

function ExportButton({ icon: Icon, label, description }) {
  return (
    <button className="rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{label}</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
        </div>
      </div>
    </button>
  );
}

function FilterBlock({ state }) {
  const methods = ['all', 'GET', 'POST', 'PUT', 'DELETE'];
  const componentTypes = ['all', 'controllers', 'services', 'repositories', 'dtos'];

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Component type</label>
        <select value={state.filters.type} onChange={(event) => state.setFilters({ ...state.filters, type: event.target.value })} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          {componentTypes.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">HTTP method</label>
        <select value={state.filters.httpMethod} onChange={(event) => state.setFilters({ ...state.filters, httpMethod: event.target.value })} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          {methods.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
        Autocomplete, fuzzy search and section filters should be wired to real data stores in production.
      </div>
    </div>
  );
}

function SectionToolbar({ state }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Current view</p>
        <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{state.activeSection}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:text-slate-200">
          <DocumentArrowDownIcon className="h-4 w-4" />
          PDF
        </button>
        <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:text-slate-200">
          <CodeBracketIcon className="h-4 w-4" />
          JSON
        </button>
        <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:text-slate-200">
          <ShareIcon className="h-4 w-4" />
          Share
        </button>
      </div>
    </div>
  );
}

function ComplexityTable({ model }) {
  const rows = [...model.entities.controllers, ...model.entities.services, ...model.entities.repositories, ...model.entities.dtos]
    .map((entity) => {
      const score = entity.methods?.length ?? entity.customMethods?.length ?? entity.fields?.length ?? 0;
      const complexity = score <= 2 ? 'simple' : score <= 5 ? 'medium' : 'complex';
      return {
        name: entity.name,
        score,
        complexity,
        confidence: entity.confidence,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
        <thead className="bg-slate-50 dark:bg-slate-950/50">
          <tr>
            {['Component', 'Complexity', 'Confidence'].map((header) => (
              <th key={header} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
          {rows.map((row) => (
            <tr key={row.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/70">
              <td className="px-4 py-3 text-sm font-medium text-slate-900 dark:text-white">{row.name}</td>
              <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">
                <span className={cx('inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold', complexityTone(row.complexity))}>{row.complexity}</span>
              </td>
              <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">
                <ConfidenceBadge value={row.confidence} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function pieData(model) {
  return [
    { name: 'Controllers', value: model.entities.controllers.length, color: COLORS.primary },
    { name: 'Services', value: model.entities.services.length, color: COLORS.accent },
    { name: 'Repositories', value: model.entities.repositories.length, color: COLORS.success },
  ];
}

function barData(model) {
  return [...model.entities.controllers, ...model.entities.services, ...model.entities.repositories].map((entity) => ({
    name: entity.name,
    value: entity.methods?.length ?? entity.customMethods?.length ?? 0,
  }));
}

function lineData(model) {
  return [...model.entities.controllers, ...model.entities.services, ...model.entities.repositories, ...model.entities.dtos].map((entity, index) => ({
    name: entity.name,
    value: entity.confidence,
    index,
  }));
}

function trendData(model) {
  return lineData(model).map((item) => ({
    name: item.name,
    confidence: item.value,
    maintainability: 100 - item.index * 4,
  }));
}

function radarData(model) {
  return [
    { subject: 'Testability', A: model.statistics.testability, B: 74 },
    { subject: 'Documentation', A: model.statistics.documentation, B: 81 },
    { subject: 'Maintainability', A: model.statistics.maintainability, B: 89 },
    { subject: 'Confidence', A: model.statistics.confidence, B: 92 },
  ];
}

function filterComponents(model, filters) {
  const query = filters.query.trim().toLowerCase();
  const match = (entity, kind) => {
    if (filters.type !== 'all' && filters.type !== kind) return false;
    if (!query) return true;
    const haystack = JSON.stringify(entity).toLowerCase();
    return haystack.includes(query);
  };
  return {
    controllers: model.entities.controllers.filter((item) => match(item, 'controllers')),
    services: model.entities.services.filter((item) => match(item, 'services')),
    repositories: model.entities.repositories.filter((item) => match(item, 'repositories')),
    dtos: model.entities.dtos.filter((item) => match(item, 'dtos')),
  };
}

const lightPalette = {
  bg: 'bg-slate-50 text-slate-900',
  header: 'bg-white/85 border-slate-200',
  sidebar: 'border-slate-200',
  surface: 'bg-white',
};

const darkPalette = {
  bg: 'bg-slate-950 text-slate-50',
  header: 'bg-slate-950/80 border-slate-800',
  sidebar: 'border-slate-800',
  surface: 'bg-slate-900',
};

export default function DashboardPage({ model = mockModel }) {
  return <MainLayout model={model} />;
}
