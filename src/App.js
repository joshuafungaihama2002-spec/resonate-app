import React, { useState, useMemo } from "react";
import { Music, Mail, MessageCircle, Check, Clock, Plus, X, ChevronRight, Send, CalendarDays, Users, ListMusic, LogOut, Shield, ArrowLeft } from "lucide-react";

// ---------- Seed data ----------
const MONTHLY_DUE = 25;
const today = new Date(2026, 5, 26);
const monthsOfYear = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const currentMonthIdx = today.getMonth();

const seedMembers = [
  { id: "m1", name: "Adaeze Okafor", email: "adaeze.okafor@example.com", phone: "+1 555 010 2231", voice: "Soprano", joined: "2024-02", pin: "1010",
    payments: { 0:true,1:true,2:true,3:true,4:false,5:false } },
  { id: "m2", name: "Tomiwa Bello", email: "tomiwa.bello@example.com", phone: "+1 555 010 7745", voice: "Tenor", joined: "2023-11", pin: "2020",
    payments: { 0:true,1:true,2:true,3:true,4:true,5:false } },
  { id: "m3", name: "Grace Mensah", email: "grace.mensah@example.com", phone: "+1 555 010 9123", voice: "Alto", joined: "2024-06", pin: "3030",
    payments: { 0:true,1:false,2:false,3:true,4:false,5:false } },
  { id: "m4", name: "Daniel Achebe", email: "daniel.achebe@example.com", phone: "+1 555 010 4456", voice: "Bass", joined: "2022-09", pin: "4040",
    payments: { 0:true,1:true,2:true,3:true,4:true,5:true } },
  { id: "m5", name: "Ifeoma Nwosu", email: "ifeoma.nwosu@example.com", phone: "+1 555 010 6602", voice: "Soprano", joined: "2025-01", pin: "5050",
    payments: { 0:false,1:true,2:true,3:false,4:false,5:false } },
  { id: "m6", name: "Kwame Asante", email: "kwame.asante@example.com", phone: "+1 555 010 3318", voice: "Tenor", joined: "2024-04", pin: "6060",
    payments: { 0:true,1:true,2:false,3:true,4:true,5:false } },
];

const seedActivities = [
  { id: "a1", title: "Easter Cantata Rehearsal Series", status: "In progress", detail: "4 of 6 rehearsals complete. Final dress rehearsal needs all voice parts.", due: "Jul 12" },
  { id: "a2", title: "New Choir Robes", status: "Funding", detail: "Fabric deposit paid. Awaiting balance from group dues before tailoring begins.", due: "Aug 01" },
  { id: "a3", title: "Outreach: Sunrise Care Home Visit", status: "Planning", detail: "Song list drafted. Need transport sign-ups from 3 more members.", due: "Jul 20" },
  { id: "a4", title: "Annual Ministry Retreat", status: "Upcoming", detail: "Venue booked. Deposit drawn from group fund — contributes to this month's shortfall.", due: "Sep 05" },
];

const monthLabel = (idx) => `${monthsOfYear[idx]} 2026`;

function centsOwed(member) {
  let owed = 0, paidCount = 0;
  for (let i = 0; i <= currentMonthIdx; i++) {
    if (member.payments[i]) paidCount++;
    else owed += MONTHLY_DUE;
  }
  return { owed, paidCount, totalMonths: currentMonthIdx + 1 };
}

// ---------- Small UI atoms ----------
function Pill({ children, tone = "neutral" }) {
  const tones = {
    paid: "bg-[#5B7065] text-[#F7F3E8]",
    owed: "bg-[#A8553D] text-[#F7F3E8]",
    neutral: "bg-[#3D3552] text-[#C9A961] border border-[#54486B]",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  );
}

// The signature element: a "hymn stave" rendering of a member's payment history.
// Filled notes = paid months, hollow notes = owed months, sitting on staff lines.
function ContributionStave({ payments, upToIdx, compact = false }) {
  const months = Array.from({ length: upToIdx + 1 }, (_, i) => i);
  const noteSize = compact ? 9 : 13;
  const gap = compact ? 22 : 34;
  const width = Math.max(months.length * gap + 24, 80);
  const lineYs = compact ? [6, 14, 22] : [10, 22, 34];
  const height = compact ? 28 : 44;

  return (
    <svg width={width} height={height} className="overflow-visible">
      {lineYs.map((y, i) => (
        <line key={i} x1={4} x2={width - 4} y1={y} y2={y} stroke="#54486B" strokeWidth={1} opacity={0.5} />
      ))}
      {months.map((m, i) => {
        const paid = payments[m];
        const cx = 16 + i * gap;
        const cy = lineYs[1] + (paid ? -6 : 6) * (i % 2 === 0 ? 1 : -1) * 0.4 + (i % 3) - 1;
        return (
          <g key={m}>
            <line x1={cx} x2={cx} y1={cy} y2={cy - (compact ? 14 : 20)} stroke={paid ? "#C9A961" : "#8B7FA0"} strokeWidth={1.4} />
            <ellipse
              cx={cx} cy={cy} rx={noteSize / 2} ry={noteSize / 2.6}
              fill={paid ? "#C9A961" : "transparent"}
              stroke={paid ? "#C9A961" : "#8B7FA0"}
              strokeWidth={1.6}
              transform={`rotate(-18 ${cx} ${cy})`}
            />
            {!compact && (
              <text x={cx} y={height - 2} textAnchor="middle" fontSize="8" fill="#8B7FA0" fontFamily="JetBrains Mono, monospace">
                {monthsOfYear[m]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ---------- Notification drafting ----------
function buildReminder(member, channel) {
  const { owed, paidCount, totalMonths } = centsOwed(member);
  const first = member.name.split(" ")[0];
  if (owed === 0) {
    return channel === "email"
      ? { subject: `Resonate — you're all paid up, ${first}!`, body: `Hi ${first},\n\nJust a friendly note from Resonate: you're fully paid up through ${monthLabel(currentMonthIdx)} (${paidCount}/${totalMonths} months). Thank you for keeping the ministry's work funded — it genuinely makes a difference.\n\nIn song,\nResonate Admin` }
      : { subject: null, body: `🎵 Resonate: Hi ${first}! You're all paid up through ${monthLabel(currentMonthIdx)}. Thank you for your faithfulness to the group! 🙏` };
  }
  return channel === "email"
    ? { subject: `Resonate — monthly subscription reminder`, body: `Hi ${first},\n\nThis month closes soon — a gentle reminder that your Resonate subscription is due. Your current balance is $${owed} (covering ${totalMonths - paidCount} unpaid month${totalMonths - paidCount > 1 ? "s" : ""} out of ${totalMonths} this year).\n\nMonthly due: $${MONTHLY_DUE}\nMonths paid: ${paidCount}/${totalMonths}\nAmount owed: $${owed}\n\nYou can pay any time before month-end — every contribution keeps our activities (robes, rehearsals, outreach) on track.\n\nIn song,\nResonate Admin` }
    : { subject: null, body: `🎵 Resonate reminder: Hi ${first}, your subscription balance is $${owed} (${totalMonths - paidCount} month${totalMonths - paidCount > 1 ? "s" : ""} unpaid). Monthly due is $${MONTHLY_DUE} — please settle before month-end. Thank you! 🙏` };
}

// ---------- App ----------
export default function ResonateApp() {
  const [members, setMembers] = useState(seedMembers);
  const [session, setSession] = useState(null); // { role: 'admin' | 'member', memberId }
  const [view, setView] = useState("dashboard");
  const [log, setLog] = useState([]); // sent-notification log
  const [toast, setToast] = useState(null);
  const [loginErr, setLoginErr] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [newMember, setNewMember] = useState({ name: "", email: "", phone: "", voice: "Soprano" });

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2200); };

  const totals = useMemo(() => {
    let collected = 0, outstanding = 0;
    members.forEach((m) => {
      const { owed, paidCount } = centsOwed(m);
      collected += paidCount * MONTHLY_DUE;
      outstanding += owed;
    });
    return { collected, outstanding };
  }, [members]);

  function togglePayment(memberId, monthIdx) {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, payments: { ...m.payments, [monthIdx]: !m.payments[monthIdx] } } : m
      )
    );
  }

  function sendReminder(member, channel) {
    const draft = buildReminder(member, channel);
    setLog((prev) => [
      { id: `${Date.now()}-${member.id}-${channel}`, member: member.name, channel, time: "just now", ...draft },
      ...prev,
    ]);
    flash(`${channel === "email" ? "Email" : "WhatsApp message"} queued for ${member.name.split(" ")[0]}`);
  }

  function sendAllReminders(channel) {
    members.forEach((m) => {
      const { owed } = centsOwed(m);
      if (owed > 0) sendReminder(m, channel);
    });
  }

  function handleLogin(role, id, pin) {
    if (role === "admin") {
      if (pin === "9999") { setSession({ role: "admin" }); setLoginErr(""); setView("dashboard"); }
      else setLoginErr("Incorrect admin passcode.");
      return;
    }
    const m = members.find((mm) => mm.id === id);
    if (m && m.pin === pin) { setSession({ role: "member", memberId: id }); setLoginErr(""); setView("dashboard"); }
    else setLoginErr("That PIN doesn't match our records.");
  }

  if (!session) return <LoginScreen members={members} onLogin={handleLogin} error={loginErr} />;

  return (
    <div className="min-h-screen w-full" style={{ background: "#241F38", fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        .font-display { font-family: 'Fraunces', serif; font-optical-sizing: auto; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        ::selection { background: #C9A961; color: #241F38; }
        @media (prefers-reduced-motion: no-preference) {
          .fade-in { animation: fadeIn 0.4s ease both; }
        }
        @keyframes fadeIn { from { opacity:0; transform: translateY(6px);} to {opacity:1; transform: translateY(0);} }
        button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid #C9A961; outline-offset: 2px; }
      `}</style>

      {toast && (
        <div className="fixed top-4 right-4 z-50 fade-in px-4 py-3 rounded-lg shadow-xl text-sm font-medium" style={{ background: "#C9A961", color: "#241F38" }}>
          {toast}
        </div>
      )}

      <Header session={session} members={members} onLogout={() => { setSession(null); setView("dashboard"); }} />

      {session.role === "admin" ? (
        <AdminView
          members={members}
          totals={totals}
          view={view}
          setView={setView}
          togglePayment={togglePayment}
          sendReminder={sendReminder}
          sendAllReminders={sendAllReminders}
          log={log}
          addOpen={addOpen}
          setAddOpen={setAddOpen}
          newMember={newMember}
          setNewMember={setNewMember}
          setMembers={setMembers}
          flash={flash}
        />
      ) : (
        <MemberView member={members.find((m) => m.id === session.memberId)} sendReminder={sendReminder} />
      )}
    </div>
  );
}

// ---------- Login ----------
function LoginScreen({ members, onLogin, error }) {
  const [mode, setMode] = useState("member");
  const [memberId, setMemberId] = useState(members[0].id);
  const [pin, setPin] = useState("");

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "radial-gradient(circle at 30% 20%, #2B2640, #1A1628 70%)" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Inter:wght@400;500;600&display=swap');`}</style>
      <div className="w-full max-w-sm fade-in" style={{ animation: "fadeIn .5s ease both" }}>
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: "#C9A961" }}>
            <Music size={20} color="#241F38" />
          </div>
          <div>
            <p className="text-2xl leading-none" style={{ fontFamily: "Fraunces, serif", color: "#F7F3E8", fontWeight: 600 }}>Resonate</p>
            <p className="text-xs tracking-widest uppercase" style={{ color: "#8B7FA0" }}>Music Ministry</p>
          </div>
        </div>

        <div className="rounded-2xl p-6" style={{ background: "#2B2640", border: "1px solid #3D3552" }}>
          <div className="flex rounded-lg overflow-hidden mb-5 text-sm font-medium" style={{ background: "#1A1628" }}>
            {["member", "admin"].map((m) => (
              <button key={m} onClick={() => { setMode(m); setPin(""); }}
                className="flex-1 py-2.5 capitalize transition-colors"
                style={{ background: mode === m ? "#C9A961" : "transparent", color: mode === m ? "#241F38" : "#8B7FA0" }}>
                {m}
              </button>
            ))}
          </div>

          {mode === "member" ? (
            <div className="space-y-3">
              <label className="block text-xs uppercase tracking-wide" style={{ color: "#8B7FA0" }}>Choose your name</label>
              <select value={memberId} onChange={(e) => setMemberId(e.target.value)}
                className="w-full rounded-lg px-3 py-2.5 text-sm" style={{ background: "#1A1628", color: "#F7F3E8", border: "1px solid #3D3552" }}>
                {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <label className="block text-xs uppercase tracking-wide pt-1" style={{ color: "#8B7FA0" }}>4-digit PIN</label>
              <input value={pin} onChange={(e) => setPin(e.target.value)} type="password" maxLength={4} placeholder="••••"
                className="w-full rounded-lg px-3 py-2.5 text-sm font-mono" style={{ background: "#1A1628", color: "#F7F3E8", border: "1px solid #3D3552" }} />
              <p className="text-xs" style={{ color: "#8B7FA0" }}>Demo PIN: 1010 (Adaeze) · each seeded member uses their listed PIN.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <label className="block text-xs uppercase tracking-wide" style={{ color: "#8B7FA0" }}>Admin passcode</label>
              <input value={pin} onChange={(e) => setPin(e.target.value)} type="password" maxLength={4} placeholder="••••"
                className="w-full rounded-lg px-3 py-2.5 text-sm font-mono" style={{ background: "#1A1628", color: "#F7F3E8", border: "1px solid #3D3552" }} />
              <p className="text-xs" style={{ color: "#8B7FA0" }}>Demo passcode: 9999</p>
            </div>
          )}

          {error && <p className="text-xs mt-3" style={{ color: "#A8553D" }}>{error}</p>}

          <button onClick={() => onLogin(mode, memberId, pin)}
            className="w-full mt-5 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
            style={{ background: "#C9A961", color: "#241F38" }}>
            Continue <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Header ----------
function Header({ session, members, onLogout }) {
  const me = session.role === "member" ? members.find((m) => m.id === session.memberId) : null;
  return (
    <header className="px-5 sm:px-8 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid #3D3552" }}>
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "#C9A961" }}>
          <Music size={16} color="#241F38" />
        </div>
        <div>
          <p className="font-display leading-none text-lg" style={{ color: "#F7F3E8", fontWeight: 600 }}>Resonate</p>
          <p className="text-[10px] tracking-widest uppercase" style={{ color: "#8B7FA0" }}>
            {session.role === "admin" ? "Admin console" : `Member · ${me?.voice}`}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {me && <span className="text-sm hidden sm:inline" style={{ color: "#F7F3E8" }}>{me.name}</span>}
        <button onClick={onLogout} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition-colors"
          style={{ color: "#8B7FA0", border: "1px solid #3D3552" }}>
          <LogOut size={13} /> Sign out
        </button>
      </div>
    </header>
  );
}

// ---------- Admin ----------
function AdminView({ members, totals, view, setView, togglePayment, sendReminder, sendAllReminders, log, addOpen, setAddOpen, newMember, setNewMember, setMembers, flash }) {
  const tabs = [
    { id: "dashboard", label: "Overview", icon: Shield },
    { id: "members", label: "Members", icon: Users },
    { id: "activities", label: "Activities", icon: ListMusic },
    { id: "notify", label: "Notifications", icon: Send },
  ];

  function addMember() {
    if (!newMember.name.trim()) { flash("Member needs a name."); return; }
    const id = `m${Date.now()}`;
    setMembers((prev) => [...prev, { id, ...newMember, joined: "2026-06", pin: String(1000 + prev.length), payments: {} }]);
    setNewMember({ name: "", email: "", phone: "", voice: "Soprano" });
    setAddOpen(false);
    flash(`${newMember.name} added to the roster`);
  }

  return (
    <div className="px-5 sm:px-8 py-6 max-w-6xl mx-auto">
      <nav className="flex gap-1.5 mb-7 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = view === t.id;
          return (
            <button key={t.id} onClick={() => setView(t.id)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors"
              style={{ background: active ? "#C9A961" : "#2B2640", color: active ? "#241F38" : "#8B7FA0" }}>
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </nav>

      {view === "dashboard" && <OverviewTab members={members} totals={totals} />}
      {view === "members" && (
        <MembersTab members={members} togglePayment={togglePayment} sendReminder={sendReminder}
          addOpen={addOpen} setAddOpen={setAddOpen} newMember={newMember} setNewMember={setNewMember} addMember={addMember} />
      )}
      {view === "activities" && <ActivitiesTab totals={totals} />}
      {view === "notify" && <NotifyTab members={members} sendReminder={sendReminder} sendAllReminders={sendAllReminders} log={log} />}
    </div>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div className="rounded-2xl p-5 fade-in" style={{ background: "#2B2640", border: "1px solid #3D3552" }}>
      <p className="text-xs uppercase tracking-wide mb-2" style={{ color: "#8B7FA0" }}>{label}</p>
      <p className="font-mono text-3xl" style={{ color: accent || "#F7F3E8" }}>{value}</p>
      {sub && <p className="text-xs mt-1.5" style={{ color: "#8B7FA0" }}>{sub}</p>}
    </div>
  );
}

function OverviewTab({ members, totals }) {
  const fullyPaid = members.filter((m) => centsOwed(m).owed === 0).length;
  return (
    <div className="space-y-7 fade-in">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <StatCard label="Collected (YTD)" value={`$${totals.collected}`} accent="#C9A961" sub={`Through ${monthLabel(currentMonthIdx)}`} />
        <StatCard label="Outstanding" value={`$${totals.outstanding}`} accent={totals.outstanding ? "#A8553D" : "#5B7065"} sub="Owed across roster" />
        <StatCard label="Members" value={members.length} sub={`${fullyPaid} fully paid`} />
        <StatCard label="Monthly due" value={`$${MONTHLY_DUE}`} sub="Per member" />
      </div>

      <div>
        <h2 className="font-display text-xl mb-4" style={{ color: "#F7F3E8" }}>Contribution staves</h2>
        <p className="text-sm mb-4" style={{ color: "#8B7FA0" }}>Filled notes are paid months; hollow notes are owed. Read left to right, January onward.</p>
        <div className="rounded-2xl p-5 space-y-4" style={{ background: "#2B2640", border: "1px solid #3D3552" }}>
          {members.map((m) => {
            const { owed } = centsOwed(m);
            return (
              <div key={m.id} className="flex items-center gap-4 py-2" style={{ borderBottom: "1px solid #322B4A" }}>
                <div className="w-32 shrink-0">
                  <p className="text-sm font-medium" style={{ color: "#F7F3E8" }}>{m.name}</p>
                  <p className="text-xs" style={{ color: "#8B7FA0" }}>{m.voice}</p>
                </div>
                <ContributionStave payments={m.payments} upToIdx={currentMonthIdx} />
                <div className="ml-auto">
                  {owed === 0 ? <Pill tone="paid"><Check size={11} /> Settled</Pill> : <Pill tone="owed">${owed} owed</Pill>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MembersTab({ members, togglePayment, sendReminder, addOpen, setAddOpen, newMember, setNewMember, addMember }) {
  const [expanded, setExpanded] = useState(null);
  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl" style={{ color: "#F7F3E8" }}>Roster</h2>
        <button onClick={() => setAddOpen(!addOpen)} className="flex items-center gap-1.5 text-sm font-medium px-3.5 py-2 rounded-full"
          style={{ background: "#C9A961", color: "#241F38" }}>
          <Plus size={14} /> Add member
        </button>
      </div>

      {addOpen && (
        <div className="rounded-2xl p-5 mb-5 fade-in grid sm:grid-cols-2 gap-3" style={{ background: "#2B2640", border: "1px solid #3D3552" }}>
          {["name", "email", "phone"].map((field) => (
            <input key={field} placeholder={field[0].toUpperCase() + field.slice(1)} value={newMember[field]}
              onChange={(e) => setNewMember({ ...newMember, [field]: e.target.value })}
              className="rounded-lg px-3 py-2 text-sm" style={{ background: "#1A1628", color: "#F7F3E8", border: "1px solid #3D3552" }} />
          ))}
          <select value={newMember.voice} onChange={(e) => setNewMember({ ...newMember, voice: e.target.value })}
            className="rounded-lg px-3 py-2 text-sm" style={{ background: "#1A1628", color: "#F7F3E8", border: "1px solid #3D3552" }}>
            {["Soprano", "Alto", "Tenor", "Bass"].map((v) => <option key={v}>{v}</option>)}
          </select>
          <button onClick={addMember} className="sm:col-span-2 py-2 rounded-lg text-sm font-semibold" style={{ background: "#5B7065", color: "#F7F3E8" }}>
            Save member
          </button>
        </div>
      )}

      <div className="space-y-3">
        {members.map((m) => {
          const { owed, paidCount, totalMonths } = centsOwed(m);
          const open = expanded === m.id;
          return (
            <div key={m.id} className="rounded-2xl overflow-hidden" style={{ background: "#2B2640", border: "1px solid #3D3552" }}>
              <button onClick={() => setExpanded(open ? null : m.id)} className="w-full flex items-center gap-4 p-4 text-left">
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-display text-sm shrink-0" style={{ background: "#3D3552", color: "#C9A961" }}>
                  {m.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium" style={{ color: "#F7F3E8" }}>{m.name}</p>
                  <p className="text-xs" style={{ color: "#8B7FA0" }}>{m.voice} · {paidCount}/{totalMonths} months paid</p>
                </div>
                {owed === 0 ? <Pill tone="paid"><Check size={11} /> Settled</Pill> : <Pill tone="owed">${owed} owed</Pill>}
                <ChevronRight size={16} color="#8B7FA0" style={{ transform: open ? "rotate(90deg)" : "none", transition: "transform .2s" }} />
              </button>
              {open && (
                <div className="px-4 pb-4 pt-1 fade-in" style={{ borderTop: "1px solid #322B4A" }}>
                  <p className="text-xs uppercase tracking-wide mt-3 mb-2" style={{ color: "#8B7FA0" }}>Tap a month to toggle paid / owed</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {Array.from({ length: currentMonthIdx + 1 }, (_, i) => i).map((i) => (
                      <button key={i} onClick={() => togglePayment(m.id, i)}
                        className="px-3 py-1.5 rounded-full text-xs font-mono transition-colors"
                        style={{ background: m.payments[i] ? "#5B7065" : "#3D3552", color: m.payments[i] ? "#F7F3E8" : "#A8553D", border: m.payments[i] ? "none" : "1px solid #A8553D" }}>
                        {monthsOfYear[i]} {m.payments[i] ? "✓" : `$${MONTHLY_DUE}`}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs" style={{ color: "#8B7FA0" }}>
                    <span>{m.email}</span> · <span>{m.phone}</span> · <span>Joined {m.joined}</span>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => sendReminder(m, "email")} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full" style={{ background: "#3D3552", color: "#F7F3E8" }}>
                      <Mail size={12} /> Send email reminder
                    </button>
                    <button onClick={() => sendReminder(m, "whatsapp")} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full" style={{ background: "#3D3552", color: "#F7F3E8" }}>
                      <MessageCircle size={12} /> Send WhatsApp reminder
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ActivitiesTab({ totals }) {
  const statusTone = { "In progress": "#C9A961", Funding: "#A8553D", Planning: "#8B7FA0", Upcoming: "#5B7065" };
  return (
    <div className="fade-in">
      <h2 className="font-display text-xl mb-1" style={{ color: "#F7F3E8" }}>Group activities</h2>
      <p className="text-sm mb-5" style={{ color: "#8B7FA0" }}>What the group is working on, and what it needs from the fund.</p>
      <div className="grid sm:grid-cols-2 gap-4">
        {seedActivities.map((a) => (
          <div key={a.id} className="rounded-2xl p-5" style={{ background: "#2B2640", border: "1px solid #3D3552" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: "#1A1628", color: statusTone[a.status] }}>{a.status}</span>
              <span className="text-xs flex items-center gap-1" style={{ color: "#8B7FA0" }}><CalendarDays size={12} /> {a.due}</span>
            </div>
            <h3 className="font-display text-base mb-1.5" style={{ color: "#F7F3E8" }}>{a.title}</h3>
            <p className="text-sm" style={{ color: "#8B7FA0" }}>{a.detail}</p>
          </div>
        ))}
      </div>
      <div className="rounded-2xl p-5 mt-5 flex items-center justify-between" style={{ background: "#2B2640", border: "1px solid #3D3552" }}>
        <div>
          <p className="text-sm font-medium" style={{ color: "#F7F3E8" }}>Outstanding dues are holding activities back</p>
          <p className="text-xs mt-1" style={{ color: "#8B7FA0" }}>${totals.outstanding} owed across the group could move robes and the retreat deposit forward.</p>
        </div>
        <ListMusic size={28} color="#C9A961" />
      </div>
    </div>
  );
}

function NotifyTab({ members, sendReminder, sendAllReminders, log }) {
  const owing = members.filter((m) => centsOwed(m).owed > 0);
  return (
    <div className="fade-in grid lg:grid-cols-[1.1fr_1fr] gap-6">
      <div>
        <h2 className="font-display text-xl mb-1" style={{ color: "#F7F3E8" }}>Month-end reminders</h2>
        <p className="text-sm mb-5" style={{ color: "#8B7FA0" }}>
          {owing.length} of {members.length} members still owe for {monthLabel(currentMonthIdx)}. Drafts are queued here —
          connect a real email/WhatsApp provider server-side to actually deliver them.
        </p>
        <div className="flex gap-2 mb-5">
          <button onClick={() => sendAllReminders("email")} disabled={!owing.length}
            className="flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-full disabled:opacity-40"
            style={{ background: "#C9A961", color: "#241F38" }}>
            <Mail size={14} /> Email all who owe
          </button>
          <button onClick={() => sendAllReminders("whatsapp")} disabled={!owing.length}
            className="flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-full disabled:opacity-40"
            style={{ background: "#5B7065", color: "#F7F3E8" }}>
            <MessageCircle size={14} /> WhatsApp all who owe
          </button>
        </div>

        <div className="rounded-2xl divide-y" style={{ background: "#2B2640", border: "1px solid #3D3552" }}>
          {owing.length === 0 && <p className="text-sm p-5" style={{ color: "#8B7FA0" }}>Everyone is settled — nothing to chase this month. 🎉</p>}
          {owing.map((m) => {
            const { owed } = centsOwed(m);
            return (
              <div key={m.id} className="flex items-center gap-3 p-4" style={{ borderColor: "#322B4A" }}>
                <div className="flex-1">
                  <p className="text-sm font-medium" style={{ color: "#F7F3E8" }}>{m.name}</p>
                  <p className="text-xs" style={{ color: "#8B7FA0" }}>Owes ${owed}</p>
                </div>
                <button onClick={() => sendReminder(m, "email")} className="p-2 rounded-full" style={{ background: "#3D3552" }}><Mail size={14} color="#C9A961" /></button>
                <button onClick={() => sendReminder(m, "whatsapp")} className="p-2 rounded-full" style={{ background: "#3D3552" }}><MessageCircle size={14} color="#5B7065" /></button>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl mb-1" style={{ color: "#F7F3E8" }}>Outbox</h2>
        <p className="text-sm mb-5" style={{ color: "#8B7FA0" }}>What's been drafted and queued, most recent first.</p>
        <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
          {log.length === 0 && <p className="text-sm" style={{ color: "#8B7FA0" }}>Nothing sent yet.</p>}
          {log.map((entry) => (
            <div key={entry.id} className="rounded-xl p-4 fade-in" style={{ background: "#2B2640", border: "1px solid #3D3552" }}>
              <div className="flex items-center gap-2 mb-2">
                {entry.channel === "email" ? <Mail size={13} color="#C9A961" /> : <MessageCircle size={13} color="#5B7065" />}
                <span className="text-sm font-medium" style={{ color: "#F7F3E8" }}>{entry.member}</span>
                <span className="text-xs ml-auto" style={{ color: "#8B7FA0" }}>{entry.time}</span>
              </div>
              {entry.subject && <p className="text-xs font-medium mb-1" style={{ color: "#C9A961" }}>{entry.subject}</p>}
              <p className="text-xs whitespace-pre-line" style={{ color: "#8B7FA0" }}>{entry.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- Member ----------
function MemberView({ member, sendReminder }) {
  const { owed, paidCount, totalMonths } = centsOwed(member);
  return (
    <div className="px-5 sm:px-8 py-6 max-w-2xl mx-auto fade-in">
      <h1 className="font-display text-2xl mb-1" style={{ color: "#F7F3E8" }}>Hi {member.name.split(" ")[0]} 👋</h1>
      <p className="text-sm mb-6" style={{ color: "#8B7FA0" }}>Here's where your subscription stands for {monthLabel(currentMonthIdx)}.</p>

      <div className="rounded-2xl p-6 mb-5" style={{ background: owed === 0 ? "#28332E" : "#2B2640", border: `1px solid ${owed === 0 ? "#5B7065" : "#3D3552"}` }}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide mb-1" style={{ color: "#8B7FA0" }}>{owed === 0 ? "You're settled" : "Amount owed"}</p>
            <p className="font-mono text-4xl" style={{ color: owed === 0 ? "#5B7065" : "#A8553D" }}>${owed}</p>
          </div>
          {owed === 0 ? <Check size={32} color="#5B7065" /> : <Clock size={32} color="#A8553D" />}
        </div>
        <p className="text-sm mt-3" style={{ color: "#F7F3E8" }}>
          {paidCount} of {totalMonths} months paid this year · ${MONTHLY_DUE}/month
        </p>
      </div>

      <h2 className="font-display text-lg mb-3" style={{ color: "#F7F3E8" }}>Your contribution stave</h2>
      <div className="rounded-2xl p-5 mb-5" style={{ background: "#2B2640", border: "1px solid #3D3552" }}>
        <ContributionStave payments={member.payments} upToIdx={currentMonthIdx} />
        <div className="flex gap-4 mt-3 text-xs" style={{ color: "#8B7FA0" }}>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: "#C9A961" }} /> Paid</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full inline-block border" style={{ borderColor: "#8B7FA0" }} /> Owed</span>
        </div>
      </div>

      <h2 className="font-display text-lg mb-3" style={{ color: "#F7F3E8" }}>Month by month</h2>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-6">
        {Array.from({ length: currentMonthIdx + 1 }, (_, i) => i).map((i) => (
          <div key={i} className="rounded-lg px-2 py-2.5 text-center" style={{ background: member.payments[i] ? "#28332E" : "#2B2640", border: `1px solid ${member.payments[i] ? "#5B7065" : "#3D3552"}` }}>
            <p className="text-xs font-mono" style={{ color: "#8B7FA0" }}>{monthsOfYear[i]}</p>
            <p className="text-xs font-medium mt-0.5" style={{ color: member.payments[i] ? "#5B7065" : "#A8553D" }}>
              {member.payments[i] ? "Paid" : `$${MONTHLY_DUE}`}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl p-5 flex items-center justify-between" style={{ background: "#2B2640", border: "1px solid #3D3552" }}>
        <div>
          <p className="text-sm font-medium" style={{ color: "#F7F3E8" }}>Need a copy of your reminder?</p>
          <p className="text-xs mt-0.5" style={{ color: "#8B7FA0" }}>Resend the latest balance summary to yourself.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => sendReminder(member, "email")} className="p-2.5 rounded-full" style={{ background: "#3D3552" }}><Mail size={15} color="#C9A961" /></button>
          <button onClick={() => sendReminder(member, "whatsapp")} className="p-2.5 rounded-full" style={{ background: "#3D3552" }}><MessageCircle size={15} color="#5B7065" /></button>
        </div>
      </div>
    </div>
  );
}
