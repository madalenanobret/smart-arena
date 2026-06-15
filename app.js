const STORAGE_KEY = "smartArenaData.v1";
const SESSION_KEY = "smartArenaSession.v1";

const seed = {
  users: [
    { id: "u1", nome: "Madalena Gestora", email: "admin@smartarena.pt", password: "123456", tipo: "administrador", telefone: "910 000 001", estado: "ativo" },
    { id: "u2", nome: "Inês Carvalho", email: "staff@smartarena.pt", password: "123456", tipo: "staff", telefone: "910 000 002", estado: "ativo" },
    { id: "u3", nome: "Sofia Martins", email: "cliente@smartarena.pt", password: "123456", tipo: "cliente", telefone: "910 000 003", estado: "ativo" }
  ],
  clients: [
    { id: "c1", userId: "u3", nome: "Sofia Martins", email: "cliente@smartarena.pt", telefone: "910 000 003", nivel: "Iniciado", emergencia: "Ana Martins - 919 000 111", observacoes: "Prefere aulas ao fim de semana." },
    { id: "c2", userId: "", nome: "Tomás Reis", email: "tomas@email.pt", telefone: "910 000 004", nivel: "Intermédio", emergencia: "Paula Reis - 919 000 222", observacoes: "Em evolução no galope." }
  ],
  staff: [
    { id: "s1", userId: "u2", nome: "Inês Carvalho", email: "staff@smartarena.pt", telefone: "910 000 002", funcao: "Instrutora", disponibilidade: "Segunda a sábado", estado: "ativo" },
    { id: "s2", userId: "", nome: "Miguel Andrade", email: "miguel@centro.pt", telefone: "910 000 005", funcao: "Tratador", disponibilidade: "Manhãs", estado: "ativo" }
  ],
  horses: [
    { id: "h1", nome: "Lusitano", idade: 9, raca: "Lusitana", nivel: "Intermédio", estado: "disponível", saude: "Sem alertas", observacoes: "Calmo para alunos iniciados." },
    { id: "h2", nome: "Aurora", idade: 7, raca: "Cruzado Português", nivel: "Avançado", estado: "em descanso", saude: "Descanso controlado", observacoes: "Boa para salto." },
    { id: "h3", nome: "Nobre", idade: 12, raca: "Puro Sangue Lusitano", nivel: "Iniciado", estado: "disponível", saude: "Revisão veterinária em julho", observacoes: "Muito estável." }
  ],
  lessons: [
    { id: "l1", titulo: "Iniciação à equitação", descricao: "Aula técnica com foco em postura e confiança.", instrutorId: "s1", data: "2026-06-18", inicio: "10:00", fim: "11:00", nivel: "Iniciado", lotacao: 4, estado: "agendada" },
    { id: "l2", titulo: "Treino de salto", descricao: "Sequência de obstáculos baixos.", instrutorId: "s1", data: "2026-06-19", inicio: "17:30", fim: "18:30", nivel: "Intermédio", lotacao: 3, estado: "agendada" },
    { id: "l3", titulo: "Dressage avançada", descricao: "Trabalho de precisão e transições.", instrutorId: "s1", data: "2026-06-21", inicio: "09:30", fim: "10:30", nivel: "Avançado", lotacao: 2, estado: "agendada" }
  ],
  bookings: [
    { id: "b1", clienteId: "c1", aulaId: "l1", cavaloId: "h3", estadoReserva: "confirmada", estadoPagamento: "pago" },
    { id: "b2", clienteId: "c2", aulaId: "l2", cavaloId: "h1", estadoReserva: "pendente", estadoPagamento: "por pagar" }
  ],
  payments: [
    { id: "p1", clienteId: "c1", reservaId: "b1", valor: 35, estado: "pago", metodo: "Transferência", data: "2026-06-12" },
    { id: "p2", clienteId: "c2", reservaId: "b2", valor: 35, estado: "por pagar", metodo: "A definir", data: "" }
  ],
  attendance: [
    { id: "a1", aulaId: "l1", clienteId: "c1", estado: "presente", observacoes: "Boa postura e evolução no trote." }
  ],
  messages: [
    { id: "m1", remetenteId: "u1", destinatarioId: "todos", titulo: "Aviso de horários", mensagem: "Os horários de verão já estão disponíveis no calendário.", lida: false },
    { id: "m2", remetenteId: "u2", destinatarioId: "u3", titulo: "Nota da aula", mensagem: "Na próxima aula vamos rever transições passo-trote.", lida: false }
  ],
  trainingSessions: [
    { id: "t1", clienteId: "c1", cavaloId: "h3", instrutorId: "s1", aulaId: "l1", data: "2026-06-18", notas: "Controlo de rédeas mais consistente." }
  ],
  smartJumpDevices: [
    { id: "sj1", nome: "Smart Jump 01", codigo: "SJ-ARENA-001", estado: "planeado", localizacao: "Picadeiro principal" }
  ],
  smartJumpData: []
};

let data = loadData();
let session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
let currentView = "dashboard";
let sidebarOpen = false;

function loadData() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return structuredClone(seed);
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function uid(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function byId(collection, id) {
  return data[collection].find((item) => item.id === id);
}

function currentUser() {
  return session ? data.users.find((user) => user.id === session.userId) : null;
}

function setSession(user) {
  session = { userId: user.id };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function logout() {
  session = null;
  localStorage.removeItem(SESSION_KEY);
  currentView = "dashboard";
  render();
}

function statusClass(value) {
  const danger = ["cancelada", "falta", "por pagar", "em atraso", "indisponível", "em tratamento"];
  const warn = ["pendente", "parcialmente pago", "em descanso", "lotada", "planeado"];
  if (danger.includes(value)) return "danger";
  if (warn.includes(value)) return "warn";
  return "ok";
}

function appRoot(html) {
  document.querySelector("#app").innerHTML = html;
}

function publicHome() {
  appRoot(`
    <main class="public-shell phone-frame">
      <nav class="public-nav">
        <div class="brand"><span class="brand-mark">SA</span><span>Smart Arena<br><small>EquiSmart</small></span></div>
        <div class="nav-actions">
          <button class="btn secondary" onclick="showAuth('login')">Entrar</button>
          <button class="btn gold" onclick="showAuth('registo')">Criar conta</button>
        </div>
      </nav>
      <section class="hero">
        <div>
          <h1>Smart Arena</h1>
          <p>Gestão digital para centros equestres: aulas, reservas, cavalos, clientes, staff, pagamentos manuais, mensagens e preparação para Smart Jump.</p>
          <div class="nav-actions">
            <button class="btn gold" onclick="showAuth('login')">Experimentar MVP</button>
            <button class="btn secondary" onclick="document.querySelector('#sobre').scrollIntoView({behavior:'smooth'})">Ver funcionalidades</button>
          </div>
        </div>
        <aside class="hero-panel" id="sobre">
          <h2>Incluído nesta versão gratuita</h2>
          <p class="muted">Protótipo funcional com dados locais, pronto para demonstração e para ser ligado ao Supabase.</p>
          <div class="hero-stats">
            <div class="stat"><strong>3</strong>perfis de utilizador</div>
            <div class="stat"><strong>${data.lessons.length}</strong>aulas criadas</div>
            <div class="stat"><strong>${data.horses.length}</strong>cavalos registados</div>
            <div class="stat"><strong>PWA</strong>instalável no telemóvel</div>
          </div>
          <p class="small muted">Contas teste: admin@smartarena.pt, staff@smartarena.pt, cliente@smartarena.pt. Palavra-passe: 123456.</p>
        </aside>
      </section>
    </main>
  `);
}

function showAuth(mode = "login") {
  const isRegister = mode === "registo";
  appRoot(`
    <main class="auth-wrap">
      <section class="auth-card hero-panel phone-frame">
        <div class="statusbar"><span>9:41</span><span>●●●</span></div>
        <div class="brand auth-brand"><span class="brand-mark">SA</span><span>Smart Arena</span></div>
        <h1>${isRegister ? "Criar conta" : "Iniciar sessão"}</h1>
        <p class="muted">${isRegister ? "Regista uma conta de cliente para reservar aulas." : "Entra com uma conta de teste ou com a tua conta."}</p>
        <form class="form-grid" onsubmit="${isRegister ? "registerUser" : "loginUser"}(event)">
          ${isRegister ? '<label>Nome<input required name="nome" autocomplete="name"></label>' : ""}
          <label>Email<input required type="email" name="email" autocomplete="email"></label>
          <label>Palavra-passe<input required type="password" name="password" autocomplete="current-password"></label>
          ${isRegister ? '<label>Telefone<input name="telefone"></label>' : ""}
          <button class="btn gold" type="submit">${isRegister ? "Criar conta" : "Entrar"}</button>
        </form>
        <div class="actions" style="margin-top:14px">
          <button class="btn ghost" onclick="showAuth('${isRegister ? "login" : "registo"}')">${isRegister ? "Já tenho conta" : "Criar conta de cliente"}</button>
          <button class="btn ghost" onclick="publicHome()">Voltar</button>
        </div>
        <p class="small muted">Admin: admin@smartarena.pt | Staff: staff@smartarena.pt | Cliente: cliente@smartarena.pt | Password: 123456</p>
      </section>
    </main>
  `);
}

function loginUser(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  const user = data.users.find((item) => item.email === form.get("email") && item.password === form.get("password"));
  if (!user) return alert("Email ou palavra-passe inválidos.");
  setSession(user);
  render();
}

function registerUser(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  const email = form.get("email").trim().toLowerCase();
  if (data.users.some((user) => user.email === email)) return alert("Já existe uma conta com este email.");
  const user = { id: uid("u"), nome: form.get("nome"), email, password: form.get("password"), tipo: "cliente", telefone: form.get("telefone"), estado: "ativo" };
  const client = { id: uid("c"), userId: user.id, nome: user.nome, email, telefone: user.telefone, nivel: "Iniciado", emergencia: "", observacoes: "" };
  data.users.push(user);
  data.clients.push(client);
  saveData();
  setSession(user);
  render();
}

function shell() {
  const user = currentUser();
  const nav = navFor(user.tipo);
  const bottomNav = nav.slice(0, 5);
  appRoot(`
    <div class="app-shell phone-frame">
      <aside class="sidebar ${sidebarOpen ? "open" : ""}">
        <div class="brand"><span class="brand-mark">SA</span><span>Smart Arena<br><small>${roleLabel(user.tipo)}</small></span></div>
        <nav class="side-nav">
          ${nav.map((item) => `<button class="nav-item ${currentView === item.id ? "active" : ""}" onclick="go('${item.id}')">${item.label}</button>`).join("")}
        </nav>
      </aside>
      <main class="main">
        <header class="topbar">
          <div class="statusbar"><span>9:41</span><span>●●●</span></div>
          <button class="icon-btn mobile-menu" onclick="toggleSidebar()" aria-label="Abrir menu">☰</button>
          <div><strong>${user.nome}</strong><br><span class="small muted">${user.email}</span></div>
          <button class="icon-btn" onclick="logout()" aria-label="Sair">↗</button>
        </header>
        <section class="content">${renderView(user)}</section>
        <nav class="bottom-nav">
          ${bottomNav.map((item) => `<button class="${currentView === item.id ? "active" : ""}" onclick="go('${item.id}')"><span>${navIcon(item.id)}</span>${item.label}</button>`).join("")}
        </nav>
      </main>
    </div>
  `);
}

function navFor(role) {
  const base = [{ id: "dashboard", label: "Dashboard" }, { id: "calendario", label: "Calendário" }, { id: "aulas", label: "Aulas" }, { id: "reservas", label: "Reservas" }, { id: "cavalos", label: "Cavalos" }, { id: "mensagens", label: "Mensagens" }, { id: "smartjump", label: "Smart Jump" }];
  if (role === "cliente") return base.filter((item) => !["cavalos"].includes(item.id)).concat([{ id: "perfil", label: "Perfil" }]);
  if (role === "staff") return base.concat([{ id: "presencas", label: "Presenças" }, { id: "observacoes", label: "Observações" }]);
  return base.concat([{ id: "clientes", label: "Clientes" }, { id: "staff", label: "Staff" }, { id: "pagamentos", label: "Pagamentos" }, { id: "estatisticas", label: "Estatísticas" }, { id: "config", label: "Configurações" }]);
}

function roleLabel(role) {
  return { cliente: "Cliente", staff: "Staff", administrador: "Administrador" }[role];
}

function navIcon(id) {
  return {
    dashboard: "⌂",
    calendario: "□",
    aulas: "◇",
    reservas: "✓",
    cavalos: "♘",
    mensagens: "✉",
    smartjump: "⌁"
  }[id] || "•";
}

function go(view) {
  currentView = view;
  sidebarOpen = false;
  render();
}

function toggleSidebar() {
  sidebarOpen = !sidebarOpen;
  render();
}

function renderView(user) {
  const views = {
    dashboard: dashboardView,
    calendario: calendarView,
    aulas: lessonsView,
    reservas: bookingsView,
    cavalos: horsesView,
    mensagens: messagesView,
    smartjump: smartJumpView,
    perfil: profileView,
    presencas: attendanceView,
    observacoes: trainingView,
    clientes: clientsView,
    staff: staffView,
    pagamentos: paymentsView,
    estatisticas: statsView,
    config: configView
  };
  return (views[currentView] || dashboardView)(user);
}

function title(text, action = "") {
  return `<div class="page-title"><div><h1>${text}</h1><p class="muted">Smart Arena | EquiSmart</p></div>${action}</div>`;
}

function dashboardView(user) {
  const client = data.clients.find((item) => item.userId === user.id);
  const myBookings = user.tipo === "cliente" && client ? data.bookings.filter((item) => item.clienteId === client.id) : data.bookings;
  const lessonsToday = data.lessons.filter((lesson) => lesson.data >= new Date().toISOString().slice(0, 10)).length;
  if (user.tipo === "cliente") {
    const nextBooking = myBookings.find((booking) => booking.estadoReserva !== "cancelada");
    const nextLesson = nextBooking ? byId("lessons", nextBooking.aulaId) : data.lessons[0];
    return `
      ${title(`Olá, ${user.nome.split(" ")[0]}! 👋`)}
      <section class="next-card" onclick="go('aulas')">
        <span class="card-icon">□</span>
        <div><strong>${nextLesson?.titulo || "Sem aulas marcadas"}</strong><br><span>${nextLesson ? `${datePt(nextLesson.data)} · ${nextLesson.inicio}` : "Reserva a tua próxima aula"}</span></div>
        <span>›</span>
      </section>
      <div class="quick-grid">
        ${quickAction("♘", "Reservar Aula", "aulas")}
        ${quickAction("□", "Calendário", "calendario")}
        ${quickAction("▤", "As Minhas Aulas", "reservas")}
        ${quickAction("♞", "Os Meus Cavalos", "cavalos")}
        ${quickAction("🏅", "Competições", "smartjump")}
        ${quickAction("✉", "Mensagens", "mensagens")}
        ${quickAction("€", "Pagamentos", "pagamentos")}
      </div>
    `;
  }
  if (user.tipo === "staff") {
    return `
      ${title(`Bom dia, ${user.nome.split(" ")[0]}! 👋`)}
      <div class="grid cols-4">
        ${metric("Alunos", data.clients.length)}
        ${metric("Cavalos", data.horses.length)}
        ${metric("Aulas hoje", lessonsToday)}
        ${metric("Picadeiros", 3)}
      </div>
      <section class="panel agenda-panel"><h2>Agenda de hoje</h2>${agendaList()}</section>
    `;
  }
  return `
    ${title(`Dashboard ${roleLabel(user.tipo)}`)}
    <div class="grid cols-4">
      ${metric("Aulas futuras", lessonsToday)}
      ${metric("Reservas", myBookings.length)}
      ${metric("Cavalos disponíveis", data.horses.filter((h) => h.estado === "disponível").length)}
      ${metric("Pagamentos em aberto", data.payments.filter((p) => p.estado !== "pago").length)}
    </div>
    <div class="grid cols-2" style="margin-top:16px">
      <section class="panel"><h2>Próximas aulas</h2>${lessonCards(data.lessons.slice(0, 3), user)}</section>
      <section class="panel"><h2>Avisos recentes</h2>${messageCards(user)}</section>
    </div>
  `;
}

function quickAction(icon, label, view) {
  return `<button class="quick-action" onclick="go('${view}')"><span>${icon}</span>${label}</button>`;
}

function agendaList() {
  return data.lessons.map((lesson) => {
    const staff = byId("staff", lesson.instrutorId);
    const booking = data.bookings.find((b) => b.aulaId === lesson.id);
    const horse = booking ? byId("horses", booking.cavaloId) : null;
    return `<div class="agenda-item"><strong>${lesson.inicio}</strong><div>${lesson.titulo}<br><span>${staff?.nome || "Instrutor"} · ${horse?.nome || "Cavalo por atribuir"}</span></div><em>${lesson.estado}</em></div>`;
  }).join("");
}

function metric(label, value) {
  return `<div class="card metric"><div><span class="muted">${label}</span><strong>${value}</strong></div></div>`;
}

function lessonCards(lessons, user) {
  if (!lessons.length) return `<div class="empty">Ainda não existem aulas.</div>`;
  return lessons.map((lesson) => {
    const staff = byId("staff", lesson.instrutorId);
    return `<div class="lesson-pill"><strong>${lesson.titulo}</strong><br>${datePt(lesson.data)} | ${lesson.inicio}-${lesson.fim}<br><span class="muted">${staff?.nome || "Instrutor por definir"} | ${lesson.nivel}</span>${user.tipo === "cliente" ? `<div style="margin-top:8px"><button class="btn gold" onclick="bookLesson('${lesson.id}')">Reservar</button></div>` : ""}</div>`;
  }).join("");
}

function messageCards(user) {
  const messages = data.messages.filter((msg) => msg.destinatarioId === "todos" || msg.destinatarioId === user.id);
  if (!messages.length) return `<div class="empty">Sem mensagens.</div>`;
  return messages.map((msg) => `<div class="lesson-pill"><strong>${msg.titulo}</strong><br>${msg.mensagem}</div>`).join("");
}

function calendarView() {
  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    const lessons = data.lessons.filter((lesson) => lesson.data === iso);
    return `<div class="day"><strong>${datePt(iso)}</strong>${lessons.map((lesson) => `<div class="lesson-pill">${lesson.inicio} ${lesson.titulo}<br><span class="tag ${statusClass(lesson.estado)}">${lesson.estado}</span></div>`).join("")}</div>`;
  }).join("");
  return `${title("Calendário de aulas")}<div class="calendar">${days}</div>`;
}

function lessonsView(user) {
  const canEdit = user.tipo !== "cliente";
  return `
    ${title("Gestão de aulas", canEdit ? `<button class="btn gold" onclick="openLessonModal()">Nova aula</button>` : "")}
    <div class="table-wrap"><table>
      <thead><tr><th>Aula</th><th>Data</th><th>Instrutor</th><th>Nível</th><th>Lugares</th><th>Estado</th><th>Ações</th></tr></thead>
      <tbody>${data.lessons.map((lesson) => {
        const reserved = data.bookings.filter((b) => b.aulaId === lesson.id && b.estadoReserva !== "cancelada").length;
        return `<tr><td><strong>${lesson.titulo}</strong><br><span class="muted">${lesson.descricao}</span></td><td>${datePt(lesson.data)}<br>${lesson.inicio}-${lesson.fim}</td><td>${byId("staff", lesson.instrutorId)?.nome || "-"}</td><td>${lesson.nivel}</td><td>${reserved}/${lesson.lotacao}</td><td><span class="tag ${statusClass(lesson.estado)}">${lesson.estado}</span></td><td class="actions">${user.tipo === "cliente" ? `<button class="btn gold" onclick="bookLesson('${lesson.id}')">Reservar</button>` : `<button class="btn ghost" onclick="openLessonModal('${lesson.id}')">Editar</button>`}</td></tr>`;
      }).join("")}</tbody>
    </table></div>
  `;
}

function bookingsView(user) {
  const client = data.clients.find((item) => item.userId === user.id);
  const rows = user.tipo === "cliente" && client ? data.bookings.filter((b) => b.clienteId === client.id) : data.bookings;
  if (user.tipo === "cliente") {
    return `
      ${title("As minhas reservas")}
      <div class="screen-list">${rows.map((booking) => {
        const lesson = byId("lessons", booking.aulaId);
        const horse = byId("horses", booking.cavaloId);
        return `<article class="wide-card"><div><strong>${lesson?.titulo || "Aula"}</strong><br><span>${lesson ? `${datePt(lesson.data)} · ${lesson.inicio}` : ""}</span><br><span>${horse?.nome || "Cavalo por atribuir"}</span></div><span class="tag ${statusClass(booking.estadoReserva)}">${booking.estadoReserva}</span></article>`;
      }).join("") || `<div class="empty">Ainda não tens reservas.</div>`}</div>
    `;
  }
  return `
    ${title("Reservas")}
    <div class="table-wrap"><table>
      <thead><tr><th>Cliente</th><th>Aula</th><th>Cavalo</th><th>Reserva</th><th>Pagamento</th><th>Ações</th></tr></thead>
      <tbody>${rows.map((booking) => `<tr><td>${byId("clients", booking.clienteId)?.nome || "-"}</td><td>${byId("lessons", booking.aulaId)?.titulo || "-"}</td><td>${byId("horses", booking.cavaloId)?.nome || "Por atribuir"}</td><td><span class="tag ${statusClass(booking.estadoReserva)}">${booking.estadoReserva}</span></td><td><span class="tag ${statusClass(booking.estadoPagamento)}">${booking.estadoPagamento}</span></td><td class="actions">${user.tipo === "administrador" ? adminBookingActions(booking) : `<button class="btn ghost" onclick="cancelBooking('${booking.id}')">Cancelar</button>`}</td></tr>`).join("")}</tbody>
    </table></div>
  `;
}

function adminBookingActions(booking) {
  return `<button class="btn ghost" onclick="setBookingStatus('${booking.id}','confirmada')">Confirmar</button><button class="btn ghost" onclick="setBookingStatus('${booking.id}','concluída')">Concluir</button><button class="btn danger" onclick="setBookingStatus('${booking.id}','cancelada')">Cancelar</button>`;
}

function horsesView(user) {
  const canEdit = user.tipo === "administrador";
  return `
    ${title(user.tipo === "cliente" ? "Os Meus Cavalos" : "Gestão de cavalos", canEdit ? `<button class="icon-btn add-btn" onclick="openHorseModal()">+</button>` : "")}
    <div class="screen-list">${data.horses.map((horse) => `<article class="horse-row"><img src="${horseImage(horse.id)}" alt="${horse.nome}"><div><h3>${horse.nome}</h3><p>${horse.raca} · ${horse.idade} anos<br>Nível: ${horse.nivel}</p></div><span class="tag ${statusClass(horse.estado)}">${horse.estado}</span>${canEdit ? `<button class="icon-btn" onclick="openHorseModal('${horse.id}')">›</button>` : "<span>›</span>"}</article>`).join("")}</div>
  `;
}

function horseImage(id) {
  const imgs = {
    h1: "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=220&q=80",
    h2: "https://images.unsplash.com/photo-1598974357801-cbca100e65d3?auto=format&fit=crop&w=220&q=80",
    h3: "https://images.unsplash.com/photo-1547581849-38ba650ad0de?auto=format&fit=crop&w=220&q=80"
  };
  return imgs[id] || imgs.h1;
}

function clientsView() {
  return crudTable("Clientes", data.clients, ["nome", "email", "telefone", "nivel"], "openClientModal", "c");
}

function staffView() {
  return crudTable("Staff", data.staff, ["nome", "email", "telefone", "funcao", "estado"], "openStaffModal", "s");
}

function crudTable(label, rows, fields, modalName, prefix) {
  return `
    ${title(label, `<button class="btn gold" onclick="${modalName}()">Novo registo</button>`)}
    <div class="table-wrap"><table>
      <thead><tr>${fields.map((f) => `<th>${labelField(f)}</th>`).join("")}<th>Ações</th></tr></thead>
      <tbody>${rows.map((row) => `<tr>${fields.map((f) => `<td>${row[f] || "-"}</td>`).join("")}<td><button class="btn ghost" onclick="${modalName}('${row.id}')">Editar</button></td></tr>`).join("")}</tbody>
    </table></div>
  `;
}

function attendanceView() {
  return `
    ${title("Presenças e faltas")}
    <div class="split">
      <form class="panel form-grid" onsubmit="saveAttendance(event)">
        <h2>Registar presença</h2>
        ${select("aulaId", "Aula", data.lessons, "titulo")}
        ${select("clienteId", "Cliente", data.clients, "nome")}
        <label>Estado<select name="estado"><option>presente</option><option>falta</option><option>justificada</option></select></label>
        <label>Observações<textarea name="observacoes"></textarea></label>
        <button class="btn gold">Guardar</button>
      </form>
      <div class="panel"><h2>Registos</h2>${data.attendance.map((a) => `<div class="lesson-pill"><strong>${byId("clients", a.clienteId)?.nome}</strong> | ${byId("lessons", a.aulaId)?.titulo}<br><span class="tag ${statusClass(a.estado)}">${a.estado}</span><br>${a.observacoes || ""}</div>`).join("")}</div>
    </div>
  `;
}

function trainingView() {
  return `
    ${title("Observações de treino")}
    <div class="split">
      <form class="panel form-grid" onsubmit="saveTraining(event)">
        <h2>Nova observação</h2>
        ${select("clienteId", "Cliente", data.clients, "nome")}
        ${select("cavaloId", "Cavalo", data.horses, "nome")}
        ${select("instrutorId", "Instrutor", data.staff, "nome")}
        ${select("aulaId", "Aula", data.lessons, "titulo")}
        <label>Notas de treino<textarea required name="notas"></textarea></label>
        <button class="btn gold">Guardar</button>
      </form>
      <div class="panel"><h2>Histórico</h2>${data.trainingSessions.map((t) => `<div class="lesson-pill"><strong>${byId("clients", t.clienteId)?.nome}</strong> com ${byId("horses", t.cavaloId)?.nome}<br>${t.notas}</div>`).join("")}</div>
    </div>
  `;
}

function paymentsView() {
  return `
    ${title("Pagamentos")}
    <section class="payment-hero">
      <span>Mensalidade</span>
      <small>Junho 2026</small>
      <strong>${data.payments.some((p) => p.estado !== "pago") ? "POR PAGAR" : "PAGO"}</strong>
    </section>
    <section class="payment-hero secondary-pay">
      <span>Próxima mensalidade</span>
      <strong>120,00 €</strong>
      <small>Vencimento: 01 Julho 2026</small>
    </section>
    <div class="table-wrap"><table>
      <thead><tr><th>Cliente</th><th>Reserva</th><th>Valor</th><th>Estado</th><th>Método</th><th>Ações</th></tr></thead>
      <tbody>${data.payments.map((p) => `<tr><td>${byId("clients", p.clienteId)?.nome}</td><td>${p.reservaId}</td><td>${p.valor} €</td><td><span class="tag ${statusClass(p.estado)}">${p.estado}</span></td><td>${p.metodo}</td><td><button class="btn ghost" onclick="setPayment('${p.id}','pago')">Marcar pago</button><button class="btn ghost" onclick="setPayment('${p.id}','em atraso')">Em atraso</button></td></tr>`).join("")}</tbody>
    </table></div>
  `;
}

function messagesView(user) {
  return `
    ${title("Mensagens e avisos")}
    <div class="split">
      <form class="panel form-grid" onsubmit="sendMessage(event)">
        <h2>Enviar mensagem</h2>
        <label>Destinatário<select name="destinatarioId"><option value="todos">Todos</option>${data.users.map((u) => `<option value="${u.id}">${u.nome} (${roleLabel(u.tipo)})</option>`).join("")}</select></label>
        <label>Título<input required name="titulo"></label>
        <label>Mensagem<textarea required name="mensagem"></textarea></label>
        <button class="btn gold">Enviar</button>
      </form>
      <div class="screen-list">${messageConversationCards(user)}</div>
    </div>
  `;
}

function messageConversationCards(user) {
  const messages = data.messages.filter((msg) => msg.destinatarioId === "todos" || msg.destinatarioId === user.id);
  if (!messages.length) return `<div class="empty">Sem mensagens.</div>`;
  return messages.map((msg) => `<article class="message-row"><span class="avatar">${msg.titulo[0]}</span><div><strong>${msg.titulo}</strong><p>${msg.mensagem}</p></div><small>${msg.lida ? "Lida" : "Nova"}</small></article>`).join("");
}

function smartJumpView() {
  return `
    ${title("Smart Jump")}
    <div class="grid cols-2">
      <section class="panel"><h2>Dispositivos preparados</h2>${data.smartJumpDevices.map((d) => `<div class="lesson-pill"><strong>${d.nome}</strong><br>${d.codigo} | ${d.localizacao}<br><span class="tag ${statusClass(d.estado)}">${d.estado}</span></div>`).join("")}</section>
      <section class="panel"><h2>Integração futura</h2><p>A base da Smart Arena já prevê sessões de treino, dispositivos Smart Jump e dados de desempenho. Nesta versão ainda não existe ligação real ao hardware.</p><ul><li>Altura do obstáculo</li><li>Número de saltos</li><li>Tempo de treino</li><li>Histórico por cavalo, aluno e instrutor</li></ul></section>
    </div>
  `;
}

function profileView(user) {
  const client = data.clients.find((item) => item.userId === user.id);
  return `
    ${title("Perfil do cliente")}
    <form class="panel form-grid" onsubmit="saveProfile(event)">
      <label>Nome<input name="nome" value="${client?.nome || user.nome}"></label>
      <label>Telefone<input name="telefone" value="${client?.telefone || user.telefone || ""}"></label>
      <label>Nível de equitação<input name="nivel" value="${client?.nivel || ""}"></label>
      <label>Contacto de emergência<input name="emergencia" value="${client?.emergencia || ""}"></label>
      <label>Observações<textarea name="observacoes">${client?.observacoes || ""}</textarea></label>
      <button class="btn gold">Guardar perfil</button>
    </form>
  `;
}

function statsView() {
  return `
    ${title("Estatísticas")}
    <div class="grid cols-3">
      ${metric("Clientes ativos", data.clients.length)}
      ${metric("Taxa de ocupação", `${Math.round((data.bookings.length / data.lessons.reduce((sum, l) => sum + Number(l.lotacao), 0)) * 100)}%`)}
      ${metric("Receita registada", `${data.payments.filter((p) => p.estado === "pago").reduce((sum, p) => sum + Number(p.valor), 0)} €`)}
    </div>
  `;
}

function configView() {
  return `${title("Configurações do centro")}<section class="panel"><h2>Centro equestre</h2><p class="muted">Nesta versão gratuita as configurações são locais. Na ligação ao Supabase passam para a base de dados.</p><p><strong>Nome:</strong> EquiSmart Arena</p><p><strong>Moeda:</strong> EUR</p><p><strong>Idioma:</strong> Português de Portugal</p></section>`;
}

function openLessonModal(id = "") {
  const lesson = id ? byId("lessons", id) : { titulo: "", descricao: "", instrutorId: data.staff[0]?.id || "", data: "", inicio: "", fim: "", nivel: "Iniciado", lotacao: 4, estado: "agendada" };
  modal(`
    <h2>${id ? "Editar aula" : "Nova aula"}</h2>
    <form class="form-grid" onsubmit="saveLesson(event, '${id}')">
      <label>Título<input required name="titulo" value="${lesson.titulo}"></label>
      <label>Descrição<textarea name="descricao">${lesson.descricao}</textarea></label>
      ${select("instrutorId", "Instrutor", data.staff, "nome", lesson.instrutorId)}
      <label>Data<input required type="date" name="data" value="${lesson.data}"></label>
      <label>Hora início<input required type="time" name="inicio" value="${lesson.inicio}"></label>
      <label>Hora fim<input required type="time" name="fim" value="${lesson.fim}"></label>
      <label>Nível<select name="nivel"><option>Iniciado</option><option>Intermédio</option><option>Avançado</option></select></label>
      <label>Lotação<input required type="number" min="1" name="lotacao" value="${lesson.lotacao}"></label>
      <label>Estado<select name="estado"><option>agendada</option><option>concluída</option><option>cancelada</option><option>lotada</option></select></label>
      <div class="actions"><button class="btn gold">Guardar</button><button type="button" class="btn ghost" onclick="render()">Fechar</button></div>
    </form>
  `);
}

function openHorseModal(id = "") {
  const horse = id ? byId("horses", id) : { nome: "", idade: "", raca: "", nivel: "Iniciado", estado: "disponível", saude: "", observacoes: "" };
  modal(`
    <h2>${id ? "Editar cavalo" : "Novo cavalo"}</h2>
    <form class="form-grid" onsubmit="saveHorse(event, '${id}')">
      <label>Nome<input required name="nome" value="${horse.nome}"></label>
      <label>Idade<input type="number" name="idade" value="${horse.idade}"></label>
      <label>Raça<input name="raca" value="${horse.raca}"></label>
      <label>Nível<input name="nivel" value="${horse.nivel}"></label>
      <label>Estado<select name="estado"><option>disponível</option><option>em aula</option><option>indisponível</option><option>em descanso</option><option>em tratamento</option></select></label>
      <label>Notas de saúde<input name="saude" value="${horse.saude}"></label>
      <label>Observações<textarea name="observacoes">${horse.observacoes}</textarea></label>
      <div class="actions"><button class="btn gold">Guardar</button><button type="button" class="btn ghost" onclick="render()">Fechar</button></div>
    </form>
  `);
}

function openClientModal(id = "") {
  const item = id ? byId("clients", id) : { nome: "", email: "", telefone: "", nivel: "", emergencia: "", observacoes: "" };
  genericPersonModal("Cliente", "clients", id, item, ["nome", "email", "telefone", "nivel", "emergencia", "observacoes"]);
}

function openStaffModal(id = "") {
  const item = id ? byId("staff", id) : { nome: "", email: "", telefone: "", funcao: "", disponibilidade: "", estado: "ativo" };
  genericPersonModal("Staff", "staff", id, item, ["nome", "email", "telefone", "funcao", "disponibilidade", "estado"]);
}

function genericPersonModal(label, collection, id, item, fields) {
  modal(`
    <h2>${id ? "Editar" : "Novo"} ${label}</h2>
    <form class="form-grid" onsubmit="saveGeneric(event, '${collection}', '${id}')">
      ${fields.map((f) => f === "observacoes" ? `<label>${labelField(f)}<textarea name="${f}">${item[f] || ""}</textarea></label>` : `<label>${labelField(f)}<input name="${f}" value="${item[f] || ""}"></label>`).join("")}
      <div class="actions"><button class="btn gold">Guardar</button><button type="button" class="btn ghost" onclick="render()">Fechar</button></div>
    </form>
  `);
}

function modal(content) {
  document.querySelector("#app").insertAdjacentHTML("beforeend", `<div class="modal-backdrop"><section class="modal">${content}</section></div>`);
}

function select(name, label, rows, field, selected = "") {
  return `<label>${label}<select name="${name}">${rows.map((row) => `<option value="${row.id}" ${row.id === selected ? "selected" : ""}>${row[field]}</option>`).join("")}</select></label>`;
}

function saveLesson(event, id) {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(event.target));
  values.lotacao = Number(values.lotacao);
  if (id) Object.assign(byId("lessons", id), values);
  else data.lessons.push({ id: uid("l"), ...values });
  saveData();
  render();
}

function saveHorse(event, id) {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(event.target));
  values.idade = Number(values.idade || 0);
  if (id) Object.assign(byId("horses", id), values);
  else data.horses.push({ id: uid("h"), ...values });
  saveData();
  render();
}

function saveGeneric(event, collection, id) {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(event.target));
  if (id) Object.assign(byId(collection, id), values);
  else data[collection].push({ id: uid(collection === "clients" ? "c" : "s"), userId: "", ...values });
  saveData();
  render();
}

function bookLesson(lessonId) {
  const user = currentUser();
  const client = data.clients.find((item) => item.userId === user.id);
  if (!client) return alert("Só clientes podem reservar aulas.");
  if (data.bookings.some((b) => b.clienteId === client.id && b.aulaId === lessonId && b.estadoReserva !== "cancelada")) return alert("Já tens uma reserva para esta aula.");
  const horse = data.horses.find((h) => h.estado === "disponível");
  data.bookings.push({ id: uid("b"), clienteId: client.id, aulaId: lessonId, cavaloId: horse?.id || "", estadoReserva: "pendente", estadoPagamento: "por pagar" });
  data.payments.push({ id: uid("p"), clienteId: client.id, reservaId: data.bookings.at(-1).id, valor: 35, estado: "por pagar", metodo: "A definir", data: "" });
  saveData();
  currentView = "reservas";
  render();
}

function setBookingStatus(id, status) {
  const booking = byId("bookings", id);
  booking.estadoReserva = status;
  saveData();
  render();
}

function cancelBooking(id) {
  setBookingStatus(id, "cancelada");
}

function setPayment(id, status) {
  const payment = byId("payments", id);
  payment.estado = status;
  payment.data = status === "pago" ? new Date().toISOString().slice(0, 10) : payment.data;
  const booking = byId("bookings", payment.reservaId);
  if (booking) booking.estadoPagamento = status;
  saveData();
  render();
}

function saveAttendance(event) {
  event.preventDefault();
  data.attendance.push({ id: uid("a"), ...Object.fromEntries(new FormData(event.target)) });
  saveData();
  render();
}

function saveTraining(event) {
  event.preventDefault();
  data.trainingSessions.push({ id: uid("t"), data: new Date().toISOString().slice(0, 10), ...Object.fromEntries(new FormData(event.target)) });
  saveData();
  render();
}

function sendMessage(event) {
  event.preventDefault();
  data.messages.unshift({ id: uid("m"), remetenteId: currentUser().id, lida: false, ...Object.fromEntries(new FormData(event.target)) });
  saveData();
  render();
}

function saveProfile(event) {
  event.preventDefault();
  const user = currentUser();
  const client = data.clients.find((item) => item.userId === user.id);
  const values = Object.fromEntries(new FormData(event.target));
  Object.assign(user, { nome: values.nome, telefone: values.telefone });
  if (client) Object.assign(client, values);
  saveData();
  render();
}

function datePt(iso) {
  return new Intl.DateTimeFormat("pt-PT", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(`${iso}T12:00:00`));
}

function labelField(field) {
  return {
    nome: "Nome", email: "Email", telefone: "Telefone", nivel: "Nível", emergencia: "Contacto de emergência",
    observacoes: "Observações", funcao: "Função", disponibilidade: "Disponibilidade", estado: "Estado"
  }[field] || field;
}

function render() {
  if (!session || !currentUser()) return publicHome();
  shell();
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

const demoRole = new URLSearchParams(location.search).get("demo");
if (demoRole) {
  const roleMap = { admin: "administrador", administrador: "administrador", staff: "staff", cliente: "cliente" };
  const demoUser = data.users.find((user) => user.tipo === roleMap[demoRole]);
  if (demoUser) {
    setSession(demoUser);
    history.replaceState(null, "", location.pathname);
  }
}

render();
