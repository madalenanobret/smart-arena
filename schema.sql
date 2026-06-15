-- Smart Arena | EquiSmart
-- Esquema inicial para Supabase/PostgreSQL.

create table if not exists users_profile (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid,
  nome text not null,
  email text not null unique,
  tipo_utilizador text not null check (tipo_utilizador in ('cliente', 'staff', 'administrador')),
  telefone text,
  estado text not null default 'ativo',
  criado_em timestamptz not null default now()
);

create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users_profile(id) on delete set null,
  nome text not null,
  data_nascimento date,
  telefone text,
  email text,
  nivel_equitacao text,
  contacto_emergencia text,
  observacoes text,
  criado_em timestamptz not null default now()
);

create table if not exists staff (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users_profile(id) on delete set null,
  nome text not null,
  funcao text,
  telefone text,
  email text,
  disponibilidade text,
  estado text not null default 'ativo',
  criado_em timestamptz not null default now()
);

create table if not exists horses (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  idade integer,
  raca text,
  nivel text,
  estado_disponibilidade text not null default 'disponível'
    check (estado_disponibilidade in ('disponível', 'em aula', 'indisponível', 'em descanso', 'em tratamento')),
  notas_saude text,
  observacoes text,
  criado_em timestamptz not null default now()
);

create table if not exists lessons (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  instrutor_id uuid references staff(id) on delete set null,
  data date not null,
  hora_inicio time not null,
  hora_fim time not null,
  nivel text,
  lotacao_maxima integer not null default 1,
  estado text not null default 'agendada'
    check (estado in ('agendada', 'concluída', 'cancelada', 'lotada')),
  criado_em timestamptz not null default now()
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references clients(id) on delete cascade,
  aula_id uuid references lessons(id) on delete cascade,
  cavalo_id uuid references horses(id) on delete set null,
  estado_reserva text not null default 'pendente'
    check (estado_reserva in ('pendente', 'confirmada', 'cancelada', 'concluída', 'falta')),
  estado_pagamento text not null default 'por pagar'
    check (estado_pagamento in ('pago', 'por pagar', 'parcialmente pago', 'em atraso')),
  criado_em timestamptz not null default now()
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references clients(id) on delete cascade,
  reserva_id uuid references bookings(id) on delete set null,
  valor numeric(10, 2) not null default 0,
  estado text not null default 'por pagar'
    check (estado in ('pago', 'por pagar', 'parcialmente pago', 'em atraso')),
  metodo_pagamento text,
  data_pagamento date,
  criado_em timestamptz not null default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  remetente_id uuid references users_profile(id) on delete set null,
  destinatario_id uuid references users_profile(id) on delete set null,
  titulo text not null,
  mensagem text not null,
  lida boolean not null default false,
  criado_em timestamptz not null default now()
);

create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  aula_id uuid references lessons(id) on delete cascade,
  cliente_id uuid references clients(id) on delete cascade,
  estado_presenca text not null check (estado_presenca in ('presente', 'falta', 'justificada')),
  observacoes text,
  criado_em timestamptz not null default now()
);

create table if not exists training_sessions (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references clients(id) on delete set null,
  cavalo_id uuid references horses(id) on delete set null,
  instrutor_id uuid references staff(id) on delete set null,
  aula_id uuid references lessons(id) on delete set null,
  data date not null default current_date,
  notas_treino text,
  criado_em timestamptz not null default now()
);

create table if not exists smart_jump_devices (
  id uuid primary key default gen_random_uuid(),
  nome_dispositivo text not null,
  codigo_dispositivo text not null unique,
  estado text not null default 'planeado',
  localizacao text,
  criado_em timestamptz not null default now()
);

create table if not exists smart_jump_data (
  id uuid primary key default gen_random_uuid(),
  training_session_id uuid references training_sessions(id) on delete cascade,
  device_id uuid references smart_jump_devices(id) on delete set null,
  altura_obstaculo numeric(6, 2),
  numero_saltos integer,
  tempo_treino interval,
  notas_desempenho text,
  criado_em timestamptz not null default now()
);

create index if not exists idx_lessons_data on lessons(data);
create index if not exists idx_bookings_cliente on bookings(cliente_id);
create index if not exists idx_bookings_aula on bookings(aula_id);
create index if not exists idx_training_sessions_cliente on training_sessions(cliente_id);
create index if not exists idx_smart_jump_data_session on smart_jump_data(training_session_id);
