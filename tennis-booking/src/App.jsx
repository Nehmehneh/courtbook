import { useState, useEffect } from "react";
import emailjs from "@emailjs/browser";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from "firebase/auth"; 
import { doc, setDoc, collection, addDoc, onSnapshot, query, where, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";
import { useAuth } from "./useAuth";
import { useTheme } from "./context/ThemeContext";
import "./index.css";

const COACH_SECRET      = "COACH2026";
const HEAD_COACH_SECRET = "HEADCOACH2026";
const EJS_SERVICE       = "service_lfco8nm";
const EJS_TEMPLATE      = "template_gqu0l7s";
const EJS_KEY           = "b7cveNn-CdQ0c4Vbw";

const Icon = {
  cal:    () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>,
  clock:  () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>,
  shield: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  users:  () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  sun:    () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:16,height:16}}><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>,
  moon:   () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:16,height:16}}><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>,
  warn:   () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:16,height:16,flexShrink:0}}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  wa:     () => <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" style={{width:16,height:16,flexShrink:0}}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>,
  check:  () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{width:12,height:12}}><polyline points="20 6 9 17 4 12"/></svg>,
  back:   () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:16,height:16}}><polyline points="15 18 9 12 15 6"/></svg>,
  pin:    () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:14,height:14,flexShrink:0}}><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  logout: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:16,height:16}}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  phone:  () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:13,height:13,flexShrink:0}}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.6 3.38 2 2 0 0 1 3.58 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.54a16 16 0 0 0 6.09 6.09l.92-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
  arrow:  (open) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14,transition:"transform 0.2s",transform: open?"rotate(180deg)":"rotate(0deg)"}}><polyline points="6 9 12 15 18 9"/></svg>,
};

// ── Location assignments (edit coaches array to change who is where) ────────
const LOCATIONS = [
  { id:"yacht",   name:"Yacht Club",     hours:"8:00 AM – 3:00 PM",  courts:1, firstHour:8, lastHour:15, coaches:["ismail","khaled"] },
  { id:"riyadi",  name:"Al Riyadi Club", hours:"8:00 AM – 11:00 PM", courts:1, firstHour:8, lastHour:23, coaches:["jalal","jafar"]   },
  { id:"raouche", name:"Raouche Club",   hours:"8:00 AM – 10:00 PM", courts:2, firstHour:8, lastHour:22, coaches:["khaled","jalal"]  },
];

const COACHES = [
  { id:"ismail", initials:"IS", bg:"#E1F5EE", color:"#0F6E56", name:"Coach Ismail", title:"Head Coach", availableFrom:0  },
  { id:"khaled", initials:"KH", bg:"#EEEDFE", color:"#3C3489", name:"Coach Khaled", title:"Coach",      availableFrom:0  },
  { id:"jalal",  initials:"JA", bg:"#FAECE7", color:"#993C1D", name:"Coach Jalal",  title:"Coach",      availableFrom:0  },
  { id:"jafar",  initials:"JF", bg:"#FAEEDA", color:"#854F0B", name:"Coach Jafar",  title:"Coach",      availableFrom:18 },
];

const DAYS_OF_WEEK = [
  {key:"monday",label:"Monday"},{key:"tuesday",label:"Tuesday"},{key:"wednesday",label:"Wednesday"},
  {key:"thursday",label:"Thursday"},{key:"friday",label:"Friday"},{key:"saturday",label:"Saturday"},{key:"sunday",label:"Sunday"},
];

const DAYS   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const AVATAR_COLORS = [
  {bg:"#E1F5EE",color:"#0F6E56"},{bg:"#EEEDFE",color:"#3C3489"},
  {bg:"#FAECE7",color:"#993C1D"},{bg:"#FAEEDA",color:"#854F0B"},
  {bg:"#EAF0FE",color:"#2D4DB5"},{bg:"#FDEDF5",color:"#943267"},
];

function generateSlots(first, last) {
  const slots = [];
  for (let h = first; h <= last; h++) {
    const suffix = h < 12 ? "AM" : "PM";
    const display = h <= 12 ? h : h - 12;
    slots.push(`${display}:00 ${suffix}`);
  }
  return slots;
}

function getInitials(name) {
  return name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0,2);
}

function formatPhone(p) { return p.replace(/[^0-9+]/g,""); }

function buildDefaultSchedule() {
  const s = {};
  DAYS_OF_WEEK.forEach(d => {
    s[d.key] = {};
    LOCATIONS.forEach(loc => { s[d.key][loc.id] = generateSlots(loc.firstHour, loc.lastHour); });
  });
  return s;
}

async function sendEmail(booking, statusType) {
  if (EJS_SERVICE === "YOUR_SERVICE_ID") return;
  const statusLabels = { pending:"Pending ⏳", confirmed:"Confirmed ✅", declined:"Declined ❌", cancelled:"Cancelled ❌" };
  const statusBg     = { pending:"#FAEEDA", confirmed:"#E1F5EE", declined:"#FCEBEB", cancelled:"#FCEBEB" };
  const statusColor  = { pending:"#633806", confirmed:"#085041", declined:"#A32D2D", cancelled:"#A32D2D" };
  const messages = {
    pending:   `Your session request has been received and is awaiting confirmation from the coach.`,
    confirmed: `Great news! Your session has been confirmed. We look forward to seeing you on the court!`,
    declined:  `Unfortunately your session request has been declined. Please try booking a different time slot.`,
    cancelled: `Your session has been cancelled. If you have any questions please contact us.`,
  };
  try {
    await emailjs.send(EJS_SERVICE, EJS_TEMPLATE, {
      to_name:      booking.clientName,
      to_email:     booking.clientEmail,
      coach_name:   booking.coachName,
      location:     booking.location,
      date:         booking.date,
      time:         booking.time,
      status:       statusLabels[statusType] || statusType,
      status_bg:    statusBg[statusType]     || "#FAEEDA",
      status_color: statusColor[statusType]  || "#633806",
      message:      messages[statusType]     || "",
    }, EJS_KEY);
  } catch(e) { console.log("Email error:", e); }
}

function openWhatsApp(phone, booking) {
  const c = formatPhone(phone);
  if (!c) return;
  const msg = encodeURIComponent(
    `Hi ${booking.clientName}! 🎾\n\nYour CourtBook session is confirmed!\n\n` +
    `📍 ${booking.location}\n👨‍🏫 ${booking.coachName}\n📅 ${booking.date}\n⏰ ${booking.time}\n\nSee you on the court!`
  );
  window.open(`https://wa.me/${c}?text=${msg}`, "_blank");
}

function Toast({ msg, show }) {
  return <div className={`toast ${show ? "show":""}`}>{msg}</div>;
}

function Input({ label, type="text", value, onChange, placeholder, onKeyDown }) {
  return (
    <div>
      <label style={{fontSize:12,fontWeight:600,color:"var(--text-secondary)",display:"block",marginBottom:6}}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} onKeyDown={onKeyDown}
        style={{width:"100%",padding:"12px 14px",borderRadius:"var(--radius-sm)",border:"0.5px solid var(--border-md)",
          background:"var(--bg-secondary)",color:"var(--text-primary)",fontSize:14,outline:"none",fontFamily:"inherit"}} />
    </div>
  );
}

// ── AUTH SCREEN ────────────────────────────────────────────────────────────
function AuthScreen({ showToast }) {
  const [mode,      setMode]      = useState("login");
  const [name,      setName]      = useState("");
  const [email,     setEmail]     = useState("");
  const [phone,     setPhone]     = useState("");
  const [password,  setPassword]  = useState("");
  const [coachCode, setCoachCode] = useState("");
  const [showInfo,  setShowInfo]  = useState(false);
  const [error,     setError]     = useState("");
  const [loading,   setLoading]   = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetMode, setResetMode] = useState(false);

  async function handleLogin() {
    if (!email || !password) return setError("Please fill in all fields.");
    if (coachCode && coachCode !== COACH_SECRET && coachCode !== HEAD_COACH_SECRET)
      return setError("Invalid coach code.");
    setLoading(true); setError("");
    try {
      const { user: fu } = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (coachCode === HEAD_COACH_SECRET) await updateDoc(doc(db,"users",fu.uid),{role:"headcoach"});
      else if (coachCode === COACH_SECRET)  await updateDoc(doc(db,"users",fu.uid),{role:"coach"});
    } catch { setError("Incorrect email or password."); }
    setLoading(false);
  }

  async function handleSignup() {
    if (!name.trim())         return setError("Please enter your name.");
    if (!email.trim())        return setError("Please enter your email.");
    if (!phone.trim())        return setError("Please enter your phone number.");
    if (password.length < 6)  return setError("Password must be at least 6 characters.");
    if (coachCode && coachCode !== COACH_SECRET && coachCode !== HEAD_COACH_SECRET)
      return setError("Invalid coach code. Leave empty to sign up as a client.");
    setLoading(true); setError("");
    try {
      const role = coachCode === HEAD_COACH_SECRET ? "headcoach" : coachCode === COACH_SECRET ? "coach" : "client";
      const { user: fu } = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const idx = Math.floor(Math.random() * AVATAR_COLORS.length);
      await setDoc(doc(db,"users",fu.uid), {
        name: name.trim(), email: email.trim().toLowerCase(),
        phone: formatPhone(phone.trim()), role,
        initials: getInitials(name.trim()), ...AVATAR_COLORS[idx],
        createdAt: serverTimestamp(),
      });
      showToast(`Welcome, ${name.trim()}! 🎾`);
    } catch(e) {
      if (e.code==="auth/email-already-in-use") setError("An account with this email already exists.");
      else setError("Something went wrong. Please try again.");
    }
    setLoading(false);
  }
  async function handleReset() {
    if (!email.trim()) return setError("Please enter your email first.");
    setLoading(true); setError("");
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetSent(true);
    } catch {
      setError("No account found with this email.");
    }
    setLoading(false);
  }
  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"center",padding:"2rem 1.5rem",overflowY:"auto"}}>
      <div style={{textAlign:"center",marginBottom:"1.75rem"}}>
        <div style={{fontSize:48,marginBottom:10}}>🎾</div>
        <h1 style={{fontSize:24,fontWeight:700,color:"var(--accent)",marginBottom:4}}>CourtBook</h1>
        <p style={{fontSize:14,color:"var(--text-secondary)"}}>
          {mode==="login" ? "Sign in to book your session" : "Create your account"}
        </p>
      </div>

      <div style={{display:"flex",background:"var(--bg-secondary)",borderRadius:"var(--radius-md)",padding:4,marginBottom:"1.5rem"}}>
        {["login","signup"].map(m => (
          <button key={m} onClick={() => { setMode(m); setError(""); }}
            style={{flex:1,padding:"8px",borderRadius:"var(--radius-sm)",border:"none",cursor:"pointer",
              fontSize:13,fontWeight:600,fontFamily:"inherit",
              background:mode===m?"var(--bg-primary)":"transparent",
              color:mode===m?"var(--accent)":"var(--text-secondary)",
              boxShadow:mode===m?"var(--shadow-sm)":"none"}}>
            {m==="login" ? "Sign in" : "Sign up"}
          </button>
        ))}
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        {mode==="signup" && <Input label="FULL NAME" value={name} onChange={setName} placeholder="Your full name" />}
        <Input label="EMAIL" type="email" value={email} onChange={setEmail} placeholder="your@email.com" />
        {mode==="signup" && <Input label="PHONE NUMBER" type="tel" value={phone} onChange={setPhone} placeholder="+961 71 234 567" />}
        <Input label="PASSWORD" type="password" value={password} onChange={setPassword} placeholder="••••••••"
          onKeyDown={e => e.key==="Enter" && (mode==="login" ? handleLogin() : handleSignup())} />

        <div>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
            <label style={{fontSize:12,fontWeight:600,color:"var(--text-secondary)"}}>
              COACH CODE <span style={{fontWeight:400}}>(coaches only)</span>
            </label>
            <button onClick={() => setShowInfo(s=>!s)}
              style={{fontSize:11,color:"var(--accent)",background:"none",border:"none",cursor:"pointer"}}>
              {showInfo ? "Hide" : "What's this?"}
            </button>
          </div>
          {showInfo && (
            <p style={{fontSize:12,color:"var(--text-secondary)",marginBottom:6,background:"var(--bg-secondary)",
              padding:"8px 10px",borderRadius:"var(--radius-sm)"}}>
              Coaches enter their code here. Clients leave this empty.
            </p>
          )}
          <input type="password" value={coachCode} onChange={e => setCoachCode(e.target.value)}
            placeholder="Enter coach code (coaches only)"
            style={{width:"100%",padding:"12px 14px",borderRadius:"var(--radius-sm)",border:"0.5px solid var(--border-md)",
              background:"var(--bg-secondary)",color:"var(--text-primary)",fontSize:14,outline:"none",fontFamily:"inherit"}} />
        </div>

        {error && <div style={{background:"var(--danger-light)",color:"var(--danger)",padding:"10px 14px",borderRadius:"var(--radius-sm)",fontSize:13}}>{error}</div>}

        <button className="btn btn-primary" style={{marginTop:4}}
          onClick={mode==="login" ? handleLogin : handleSignup} disabled={loading}>
          {loading ? "Please wait..." : mode==="login" ? "Sign in" : "Create account"}
        </button>

        {mode==="login" && (
          resetSent ? (
            <div style={{background:"var(--accent-light)",color:"var(--accent-text)",padding:"10px 14px",
              borderRadius:"var(--radius-sm)",fontSize:13,textAlign:"center",marginTop:8}}>
              ✅ Password reset email sent! Check your inbox.
            </div>
          ) : (
            <button onClick={handleReset} disabled={loading}
              style={{background:"none",border:"none",color:"var(--text-secondary)",fontSize:13,
                cursor:"pointer",marginTop:8,textDecoration:"underline",width:"100%"}}>
              Forgot your password?
            </button>
          )
        )}
      </div>
    </div>
  );
}

// ── BOOK SCREEN ────────────────────────────────────────────────────────────
function BookScreen({ user, showToast }) {
  const [step,             setStep]             = useState(1);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [selectedCoach,    setSelectedCoach]    = useState(null);
  const [coaches,          setCoaches]          = useState([]);
  const [dayIdx,           setDayIdx]           = useState(0);
  const [selectedSlot,     setSelectedSlot]     = useState(null);
  const [bookedSlots,      setBookedSlots]      = useState([]);
  const [schedule,         setSchedule]         = useState({});
  const [saving,           setSaving]           = useState(false);

  const today = new Date();
  const days  = Array.from({length:7},(_,i)=>{ const d=new Date(today); d.setDate(today.getDate()+i); return d; });

  const DAY_KEY_MAP = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];

  // Load coach availability in real time
  useEffect(() => {
    const unsub = onSnapshot(doc(db,"settings","coaches"), snap => {
      const data = snap.exists() ? snap.data() : {};
      setCoaches(COACHES.map(c => ({ ...c, available: data[c.id] !== false })));
    });
    return () => unsub();
  }, []);

  // Load weekly schedule in real time
  useEffect(() => {
    const unsub = onSnapshot(doc(db,"settings","schedule"), snap => {
      setSchedule(snap.exists() ? snap.data() : buildDefaultSchedule());
    });
    return () => unsub();
  }, []);

  // Real-time slot lockout for selected location + day
  useEffect(() => {
    if (!selectedLocation) return;
    const d = days[dayIdx];
    const dateStr = `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()} ${d.getFullYear()}`;
    const q = query(collection(db,"bookings"),
      where("location","==",selectedLocation.name),
      where("date","==",dateStr),
      where("status","in",["pending","confirmed"])
    );
    const unsub = onSnapshot(q, snap => {
      setBookedSlots(snap.docs.map(d => d.data().time));
    });
    return () => unsub();
  }, [selectedLocation, dayIdx]);

  function reset() { setStep(1); setSelectedLocation(null); setSelectedCoach(null); setSelectedSlot(null); setDayIdx(0); }

  // Get available slots for selected day + location from Firestore schedule
  function getAvailableSlots() {
    if (!selectedLocation || !selectedCoach) return [];
    const d      = days[dayIdx];
    const dayKey = DAY_KEY_MAP[d.getDay()];
    const slots  = schedule[dayKey]?.[selectedLocation.id] || [];
    const fromHour = selectedCoach.availableFrom || 0;
    return slots.filter(s => {
      if (bookedSlots.includes(s)) return false;
      // Parse slot hour
      const [timePart, period] = s.split(" ");
      let hour = parseInt(timePart.split(":")[0]);
      if (period === "PM" && hour !== 12) hour += 12;
      if (period === "AM" && hour === 12) hour = 0;
      return hour >= fromHour;
    });
  }

  async function confirmBooking() {
    setSaving(true);
    const d = days[dayIdx];
    const dateStr = `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()} ${d.getFullYear()}`;
    const booking = {
      clientId: user.uid, clientName: user.name,
      clientEmail: user.email, clientPhone: user.phone||"",
      coachId: selectedCoach.id, coachName: selectedCoach.name,
      location: selectedLocation.name, date: dateStr,
      time: selectedSlot, status: "pending", createdAt: serverTimestamp(),
    };
    try {
      await addDoc(collection(db,"bookings"), booking);
      reset();
      showToast("Booked! Waiting for coach confirmation 🎾");
    } catch { showToast("Something went wrong. Please try again."); }
    setSaving(false);
  }

  function StepBar() {
    return (
      <div className="step-bar">
        {["Location","Coach","Time","Confirm"].map((label,i) => {
          const n=i+1;
          return (
            <div key={n} style={{display:"flex",alignItems:"center",flex:i<3?1:"none"}}>
              <div className={`step-item ${step===n?"active":step>n?"done":""}`}>
                <div className="step-num">{step>n?<Icon.check />:n}</div>
                <span className="step-label">{label}</span>
              </div>
              {i<3 && <div className={`step-line ${step>n?"done":""}`} />}
            </div>
          );
        })}
      </div>
    );
  }

  if (step===1) return (
    <div>
      <div className="page-header"><h2>Book a session</h2><p>Welcome, {user.name}</p></div>
      <StepBar />
      {LOCATIONS.map(loc => (
        <div key={loc.id} className={`coach-card ${selectedLocation?.id===loc.id?"selected":""}`}
          onClick={() => setSelectedLocation(loc)}>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
            <div style={{width:48,height:48,borderRadius:12,background:"var(--accent-light)",
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>🎾</div>
            <div style={{flex:1}}>
              <div className="coach-name">{loc.name}</div>
              <div style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"var(--text-secondary)",marginTop:3}}>
                <Icon.pin />{loc.hours}
              </div>
            </div>
          </div>
          <div style={{display:"flex",gap:8}}>
            <span className="badge badge-green">{loc.courts} {loc.courts===1?"Court":"Courts"}</span>
            <span className="badge badge-gray">{loc.coaches.length} Coaches</span>
          </div>
        </div>
      ))}
      <button className="btn btn-primary" disabled={!selectedLocation} onClick={() => setStep(2)}>
        Continue to coach selection
      </button>
    </div>
  );

  if (step===2) {
    const locCoaches = coaches.filter(c => selectedLocation.coaches.includes(c.id));
    return (
      <div>
        <button className="btn-back" onClick={() => setStep(1)}><Icon.back /> Back</button>
        <StepBar />
        <div className="card" style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
          <span style={{fontSize:20}}>🎾</span>
          <div style={{fontWeight:600,fontSize:14}}>{selectedLocation.name}</div>
          <span style={{fontSize:12,color:"var(--text-secondary)",marginLeft:"auto"}}>{selectedLocation.hours}</span>
        </div>
        <div className="page-header" style={{marginBottom:12}}><p>Choose your coach</p></div>
        {locCoaches.map(c => (
          <div key={c.id} className={`coach-card ${selectedCoach?.id===c.id?"selected":""}`}
            style={{opacity:c.available?1:0.5,cursor:c.available?"pointer":"not-allowed"}}
            onClick={() => c.available && setSelectedCoach(c)}>
            <div className="coach-card-top">
              <div className="coach-avatar-circle" style={{background:c.bg,color:c.color}}>{c.initials}</div>
              <div style={{flex:1}}>
                <div className="coach-name">{c.name}</div>
                <div style={{fontSize:11,color:"var(--text-secondary)",marginBottom:4}}>{c.title}</div>
                <span className={`badge ${c.available?"badge-green":"badge-gray"}`}>
                  {c.available?"Available":"Unavailable"}
                </span>
              </div>
              {selectedCoach?.id===c.id && (
                <div style={{width:22,height:22,borderRadius:"50%",background:"var(--accent)",
                  display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <Icon.check />
                </div>
              )}
            </div>
          </div>
        ))}
        <button className="btn btn-primary" disabled={!selectedCoach} onClick={() => setStep(3)}>
          Continue to time selection
        </button>
      </div>
    );
  }

  if (step===3) {
    const availableSlots = getAvailableSlots();
const fromHour = selectedCoach?.availableFrom || 0;
    const allSlots = (schedule[DAY_KEY_MAP[days[dayIdx].getDay()]]?.[selectedLocation.id] || []).filter(s => {
      const [timePart, period] = s.split(" ");
      let hour = parseInt(timePart.split(":")[0]);
      if (period === "PM" && hour !== 12) hour += 12;
      if (period === "AM" && hour === 12) hour = 0;
      return hour >= fromHour;
    });
    
    return (
      <div>
        <button className="btn-back" onClick={() => setStep(2)}><Icon.back /> Back</button>
        <StepBar />
        <div className="card" style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
          <div className="coach-avatar-circle" style={{width:40,height:40,fontSize:14,background:selectedCoach.bg,color:selectedCoach.color}}>
            {selectedCoach.initials}
          </div>
          <div>
            <div style={{fontWeight:600,fontSize:14}}>{selectedCoach.name}</div>
            <div style={{fontSize:12,color:"var(--text-secondary)"}}>{selectedLocation.name}</div>
          </div>
        </div>
        <div className="week-strip">
          {days.map((d,i) => (
            <div key={i} className={`day-pill ${dayIdx===i?"active":""}`}
              onClick={() => { setDayIdx(i); setSelectedSlot(null); }}>
              <span className="dow">{DAYS[d.getDay()]}</span>
              <span className="dom">{d.getDate()}</span>
            </div>
          ))}
        </div>
        <div className="wa-badge"><Icon.wa /> WhatsApp confirmations enabled</div>
        <div className="section-label">Available slots</div>

        {allSlots.length === 0 ? (
          <div className="notice-warn">
            <Icon.warn /> No slots available for this day at {selectedLocation.name}.
          </div>
        ) : (
          <div className="slots-grid">
            {allSlots.map(s => {
              const isBooked = bookedSlots.includes(s);
              return (
                <div key={s}
                  className={`slot ${isBooked?"booked":selectedSlot===s?"selected":""}`}
                  onClick={() => !isBooked && setSelectedSlot(s)}>
                  {isBooked ? "Taken" : s}
                </div>
              );
            })}
          </div>
        )}

        <button className="btn btn-primary" disabled={!selectedSlot} onClick={() => setStep(4)}>
          Continue to confirmation
        </button>
      </div>
    );
  }

  const d = days[dayIdx];
  const dateStr = `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()} ${d.getFullYear()}`;
  return (
    <div>
      <button className="btn-back" onClick={() => setStep(3)}><Icon.back /> Back</button>
      <StepBar />
      <div className="card">
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
          <div className="coach-avatar-circle" style={{width:44,height:44,background:selectedCoach.bg,color:selectedCoach.color}}>
            {selectedCoach.initials}
          </div>
          <div>
            <div style={{fontWeight:600,fontSize:15}}>{selectedCoach.name}</div>
            <div style={{fontSize:12,color:"var(--text-secondary)"}}>{selectedLocation.name}</div>
          </div>
        </div>
        {[["Location",selectedLocation.name],["Date",dateStr],["Time",`${selectedSlot} · 60 minutes`],["Court","Court 1"]].map(([label,val]) => (
          <div key={label} className="bk-row"><span className="bk-label">{label}</span><span className="bk-val">{val}</span></div>
        ))}
      </div>
      <div className="notice-warn"><Icon.warn /> Cancellations must be made at least 24 hours before your session.</div>
      {!user.phone && <div className="notice-warn"><Icon.warn /> No phone number — WhatsApp notification will be skipped.</div>}
      <button className="btn btn-primary" disabled={saving} onClick={confirmBooking}>
        {saving ? "Saving..." : "Confirm & send Email + WhatsApp"}
      </button>
    </div>
  );
}

// ── MY SESSIONS ────────────────────────────────────────────────────────────
function SessionsScreen({ user }) {
  const [sessions,      setSessions]      = useState([]);
  const [cancelConfirm, setCancelConfirm] = useState(null);
  const [loading,       setLoading]       = useState(true);

  useEffect(() => {
    const q = query(collection(db,"bookings"), where("clientId","==",user.uid));
    const unsub = onSnapshot(q, snap => {
      setSessions(snap.docs.map(d => ({ id:d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, [user.uid]);

  async function doCancel(s) {
    await updateDoc(doc(db,"bookings",s.id), { status:"cancelled" });
    await sendEmail(s, "cancelled");
    setCancelConfirm(null);
  }

  const upcoming = sessions.filter(s => !["completed","cancelled"].includes(s.status));
  const past     = sessions.filter(s => ["completed","cancelled"].includes(s.status));

  return (
    <div>
      <div className="page-header"><h2>My sessions</h2><p>Hello, {user.name}</p></div>
      {loading && <p style={{fontSize:13,color:"var(--text-secondary)"}}>Loading...</p>}
      <div className="section-label">Upcoming</div>
      {!loading && upcoming.length===0 && <p style={{fontSize:13,color:"var(--text-secondary)",marginBottom:16}}>No upcoming sessions. Book one!</p>}
      {upcoming.map(s => (
        <div key={s.id} className="card">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
            <div>
              <div style={{fontWeight:600,fontSize:15}}>{s.time} — {s.coachName}</div>
              <div style={{fontSize:12,color:"var(--text-secondary)",marginTop:2}}>{s.location} · {s.date}</div>
            </div>
            <span className={`badge ${s.status==="confirmed"?"badge-green":s.status==="declined"?"badge-gray":"badge-amber"}`}>
              {s.status==="pending"?"Pending":s.status==="confirmed"?"Confirmed":s.status==="declined"?"Declined":s.status}
            </span>
          </div>
          {s.status==="declined" && (
            <div style={{fontSize:13,color:"var(--danger)",background:"var(--danger-light)",padding:"8px 12px",borderRadius:"var(--radius-sm)",marginBottom:8}}>
              This session was declined. Please book another time.
            </div>
          )}
          {cancelConfirm===s.id ? (
            <div>
              <div style={{fontSize:13,color:"var(--danger)",background:"var(--danger-light)",padding:"8px 12px",borderRadius:"var(--radius-sm)",marginBottom:8}}>
                Are you sure? This cannot be undone.
              </div>
              <div style={{display:"flex",gap:8}}>
                <button className="btn btn-ghost" onClick={() => setCancelConfirm(null)}>Keep it</button>
                <button className="btn btn-danger" onClick={() => doCancel(s)}>Yes, cancel</button>
              </div>
            </div>
          ) : (
            s.status!=="declined" && (
              <button className="btn btn-danger" style={{width:"100%"}} onClick={() => setCancelConfirm(s.id)}>
                Cancel session
              </button>
            )
          )}
        </div>
      ))}
      {past.length>0 && (
        <>
          <div className="section-label" style={{marginTop:16}}>Past sessions</div>
          {past.map(s => (
            <div key={s.id} className="card">
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div>
                  <div style={{fontWeight:600,fontSize:15}}>{s.time} — {s.coachName}</div>
                  <div style={{fontSize:12,color:"var(--text-secondary)",marginTop:2}}>{s.location} · {s.date}</div>
                </div>
                <span className="badge badge-gray">{s.status}</span>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// ── WEEKLY SCHEDULE NESTED UI ──────────────────────────────────────────────
function WeeklySchedule({ schedule, onToggleSlot, onSelectAll, saving }) {
  const [expandedDays, setExpandedDays] = useState({});
  const [expandedLocs, setExpandedLocs] = useState({});

  function toggleDay(key) { setExpandedDays(e => ({...e,[key]:!e[key]})); }
  function toggleLoc(key) { setExpandedLocs(e => ({...e,[key]:!e[key]})); }

  return (
    <div>
      {/* Select All / Deselect All */}
      <div style={{display:"flex",gap:8,marginBottom:14}}>
        <button className="btn btn-primary" style={{flex:1,padding:"9px",fontSize:12}}
          onClick={() => onSelectAll(true)}>✅ Select All Hours</button>
        <button className="btn btn-ghost" style={{flex:1,fontSize:12}}
          onClick={() => onSelectAll(false)}>❌ Deselect All</button>
      </div>
      {saving && <p style={{fontSize:12,color:"var(--accent)",marginBottom:8}}>Saving...</p>}

      {DAYS_OF_WEEK.map(day => {
        const dayOpen = expandedDays[day.key];
        return (
          <div key={day.key} className="card" style={{marginBottom:8,padding:"12px 14px"}}>
            {/* Day header */}
            <div onClick={() => toggleDay(day.key)}
              style={{display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer"}}>
              <span style={{fontWeight:600,fontSize:14}}>{day.label}</span>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:11,color:"var(--text-tertiary)"}}>
                  {LOCATIONS.reduce((total, loc) => total + (schedule[day.key]?.[loc.id]?.length||0), 0)} slots active
                </span>
                {Icon.arrow(dayOpen)}
              </div>
            </div>

            {/* Locations */}
            {dayOpen && (
              <div style={{marginTop:12,display:"flex",flexDirection:"column",gap:8}}>
                {LOCATIONS.map(loc => {
                  const locKey  = `${day.key}_${loc.id}`;
                  const locOpen = expandedLocs[locKey];
                  const active  = schedule[day.key]?.[loc.id] || [];
                  const all     = generateSlots(loc.firstHour, loc.lastHour);
                  return (
                    <div key={loc.id} style={{borderLeft:"2px solid var(--accent-light)",paddingLeft:10}}>
                      {/* Location header */}
                      <div onClick={() => toggleLoc(locKey)}
                        style={{display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer",padding:"6px 0"}}>
                        <span style={{fontSize:13,fontWeight:500,color:"var(--text-primary)"}}>{loc.name}</span>
                        <div style={{display:"flex",alignItems:"center",gap:6}}>
                          <span className={`badge ${active.length>0?"badge-green":"badge-gray"}`} style={{fontSize:10}}>
                            {active.length}/{all.length}
                          </span>
                          {Icon.arrow(locOpen)}
                        </div>
                      </div>

                      {/* Hour slots */}
                      {locOpen && (
                        <div style={{display:"flex",flexWrap:"wrap",gap:5,paddingBottom:8}}>
                          {all.map(slot => {
                            const on = active.includes(slot);
                            return (
                              <div key={slot} onClick={() => onToggleSlot(day.key, loc.id, slot)}
                                style={{padding:"4px 10px",borderRadius:"var(--radius-full)",fontSize:11,cursor:"pointer",
                                  fontWeight:500,transition:"all 0.15s",
                                  background: on ? "var(--accent)" : "var(--bg-tertiary)",
                                  color: on ? "#fff" : "var(--text-secondary)",
                                  border: `0.5px solid ${on?"var(--accent)":"var(--border-md)"}`}}>
                                {slot}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── COACH DASHBOARD ────────────────────────────────────────────────────────
function CoachDashboard({ user, showToast }) {
  const isHead = user?.role === "headcoach";
  const [bookings,  setBookings]  = useState([]);
  const [coaches,   setCoaches]   = useState([]);
  const [schedule,  setSchedule]  = useState({});
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [view,      setView]      = useState("requests");
  const [cancelId,  setCancelId]  = useState(null);

  // Load bookings
  useEffect(() => {
    const unsub = onSnapshot(collection(db,"bookings"), snap => {
      setBookings(snap.docs.map(d => ({ id:d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // Load coach availability from Firestore
  useEffect(() => {
    const unsub = onSnapshot(doc(db,"settings","coaches"), snap => {
      const data = snap.exists() ? snap.data() : {};
      setCoaches(COACHES.map(c => ({ ...c, available: data[c.id] !== false })));
    });
    return () => unsub();
  }, []);

  // Load weekly schedule from Firestore
  useEffect(() => {
    const unsub = onSnapshot(doc(db,"settings","schedule"), snap => {
      setSchedule(snap.exists() ? snap.data() : buildDefaultSchedule());
    });
    return () => unsub();
  }, []);

  // Save coach availability
  async function toggleCoach(id, val) {
    setCoaches(cs => cs.map(c => c.id===id ? {...c,available:val} : c));
    const current = {};
    coaches.forEach(c => { current[c.id] = c.available; });
    current[id] = val;
    await setDoc(doc(db,"settings","coaches"), current, { merge:true });
    showToast(val ? `${COACHES.find(c=>c.id===id)?.name} is now available` : `${COACHES.find(c=>c.id===id)?.name} marked unavailable`);
  }

  // Save schedule slot toggle
  async function toggleSlot(day, locId, slot) {
    setSaving(true);
    const current = schedule[day]?.[locId] || [];
    const updated = current.includes(slot) ? current.filter(s=>s!==slot) : [...current, slot];
    const newSched = { ...schedule, [day]: { ...schedule[day], [locId]: updated } };
    setSchedule(newSched);
    await setDoc(doc(db,"settings","schedule"), newSched);
    setSaving(false);
  }

  // Select all / deselect all
  async function selectAll(val) {
    setSaving(true);
    const newSched = buildDefaultSchedule();
    if (!val) {
      DAYS_OF_WEEK.forEach(d => {
        LOCATIONS.forEach(loc => { newSched[d.key][loc.id] = []; });
      });
    }
    setSchedule(newSched);
    await setDoc(doc(db,"settings","schedule"), newSched);
    setSaving(false);
    showToast(val ? "All slots activated" : "All slots deactivated");
  }

  async function updateStatus(booking, status) {
    await updateDoc(doc(db,"bookings",booking.id), { status });
    // Send email to client for both confirm and decline
    await sendEmail(booking, status);
    // Send WhatsApp only on confirmation
    if (status==="confirmed" && booking.clientPhone) {
      openWhatsApp(booking.clientPhone, booking);
    }
    showToast(status==="confirmed" ? "Session confirmed — email & WhatsApp sent ✅" : "Session declined — client notified ❌");
  }

  async function cancelSession(booking) {
    await updateDoc(doc(db,"bookings",booking.id), { status:"cancelled" });
    await sendEmail(booking, "cancelled");
    setCancelId(null);
    showToast("Session cancelled");
  }

  const pending   = bookings.filter(b => b.status==="pending");
  const confirmed = bookings.filter(b => b.status==="confirmed");

  return (
    <div>
      <div className="page-header">
        <h2>{isHead ? "Head Coach Dashboard" : "Coach Dashboard"}</h2>
        <p>Manage bookings &amp; availability</p>
      </div>

      <div className="stat-grid">
        {[[confirmed.length,"Confirmed"],[pending.length,"Pending"],[LOCATIONS.length,"Locations"]].map(([v,l]) => (
          <div key={l} className="stat-card"><div className="stat-value">{v}</div><div className="stat-label">{l}</div></div>
        ))}
      </div>

      {/* Tab switcher */}
      <div style={{display:"flex",background:"var(--bg-secondary)",borderRadius:"var(--radius-md)",padding:4,marginBottom:16}}>
        {[["requests","Requests"],["schedule","Schedule"],["availability","Availability"]].map(([key,label]) => (
          <button key={key} onClick={() => setView(key)}
            style={{flex:1,padding:"7px 4px",borderRadius:"var(--radius-sm)",border:"none",cursor:"pointer",
              fontSize:11,fontWeight:600,fontFamily:"inherit",whiteSpace:"nowrap",
              background:view===key?"var(--bg-primary)":"transparent",
              color:view===key?"var(--accent)":"var(--text-secondary)",
              boxShadow:view===key?"var(--shadow-sm)":"none"}}>
            {label} {key==="requests" && pending.length>0 && `(${pending.length})`}
          </button>
        ))}
      </div>

      {/* ── REQUESTS ── */}
      {view==="requests" && (
        <>
          <div className="section-label">Pending requests</div>
          {loading && <p style={{fontSize:13,color:"var(--text-secondary)"}}>Loading...</p>}
          {!loading && pending.length===0 && <p style={{fontSize:13,color:"var(--text-secondary)",marginBottom:16}}>No pending requests.</p>}
          {pending.map(p => (
            <div key={p.id} className="card" style={{marginBottom:10}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                <div>
                  <div style={{fontWeight:600,fontSize:15}}>{p.clientName}</div>
                  <div style={{fontSize:12,color:"var(--text-secondary)",marginTop:2}}>{p.coachName} · {p.time}</div>
                  <div style={{fontSize:12,color:"var(--text-secondary)"}}>{p.location} · {p.date}</div>
                  <div style={{fontSize:12,color:"var(--text-tertiary)",display:"flex",alignItems:"center",gap:4,marginTop:2}}>
                    <Icon.phone />{p.clientPhone||"No phone"} · {p.clientEmail}
                  </div>
                </div>
                <span className="badge badge-amber">Pending</span>
              </div>
              <div style={{display:"flex",gap:8}}>
                <button className="btn btn-primary" style={{padding:"8px 14px",fontSize:13}}
                  onClick={() => updateStatus(p,"confirmed")}>Accept</button>
                <button className="btn btn-danger" onClick={() => updateStatus(p,"declined")}>Decline</button>
              </div>
            </div>
          ))}
        </>
      )}

      {/* ── SCHEDULE ── */}
      {view==="schedule" && (
        <>
          <div className="section-label">Confirmed sessions</div>
          {!loading && confirmed.length===0 && <p style={{fontSize:13,color:"var(--text-secondary)",marginBottom:16}}>No confirmed sessions yet.</p>}
          {confirmed.map(p => (
            <div key={p.id} className="card" style={{marginBottom:10}}>
              {cancelId===p.id ? (
                <div>
                  <div style={{fontSize:13,color:"var(--danger)",background:"var(--danger-light)",padding:"8px 12px",borderRadius:"var(--radius-sm)",marginBottom:8}}>
                    Cancel {p.clientName}'s session on {p.date} at {p.time}?
                  </div>
                  <div style={{display:"flex",gap:8}}>
                    <button className="btn btn-ghost" onClick={() => setCancelId(null)}>Keep it</button>
                    <button className="btn btn-danger" onClick={() => cancelSession(p)}>Yes, cancel</button>
                  </div>
                </div>
              ) : (
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <div style={{fontWeight:600,fontSize:15}}>{p.clientName}</div>
                    <div style={{fontSize:12,color:"var(--text-secondary)",marginTop:2}}>{p.coachName} · {p.time}</div>
                    <div style={{fontSize:12,color:"var(--text-secondary)"}}>{p.location} · {p.date}</div>
                    <div style={{fontSize:12,color:"var(--text-tertiary)",display:"flex",alignItems:"center",gap:4,marginTop:2}}>
                      <Icon.phone />{p.clientPhone||"No phone"}
                    </div>
                  </div>
                  <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6}}>
                    <span className="badge badge-green">Confirmed</span>
                    {isHead && (
                      <button className="btn btn-danger" style={{fontSize:11,padding:"4px 10px"}}
                        onClick={() => setCancelId(p.id)}>
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </>
      )}

      {/* ── AVAILABILITY ── */}
      {view==="availability" && (
        <>
          <div className="section-label">Coach availability</div>
          {coaches.map(c => (
            <div key={c.id} className="card" style={{display:"flex",alignItems:"center",gap:12,marginBottom:8}}>
              <div className="coach-avatar-circle" style={{width:38,height:38,fontSize:13,background:c.bg,color:c.color}}>{c.initials}</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:14}}>{c.name}</div>
                <div style={{fontSize:11,color:"var(--text-secondary)",marginBottom:3}}>{c.title}</div>
                <span className={`badge ${c.available?"badge-green":"badge-gray"}`}>
                  {c.available?"Available":"Unavailable"}
                </span>
              </div>
              <div className={`day-toggle ${c.available?"on":""}`}
                onClick={() => toggleCoach(c.id, !c.available)} />
            </div>
          ))}

          <div className="section-label" style={{marginTop:16}}>Weekly schedule</div>
          <WeeklySchedule
            schedule={schedule}
            onToggleSlot={toggleSlot}
            onSelectAll={selectAll}
            saving={saving}
          />
        </>
      )}
    </div>
  );
}

// ── CLIENTS SCREEN (confirmed only) ────────────────────────────────────────
function ClientsScreen() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db,"bookings"), where("status","==","confirmed"));
    const unsub = onSnapshot(q, snap => {
      const map = {};
      snap.docs.forEach(d => {
        const b = d.data();
        if (!map[b.clientId]) {
          map[b.clientId] = { id:b.clientId, name:b.clientName, email:b.clientEmail, phone:b.clientPhone||"", sessions:0 };
        }
        map[b.clientId].sessions++;
      });
      setClients(Object.values(map).sort((a,b) => b.sessions - a.sessions));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <div>
      <div className="page-header"><h2>Clients</h2><p>{clients.length} active players</p></div>
      {loading && <p style={{fontSize:13,color:"var(--text-secondary)"}}>Loading...</p>}
      {clients.map((c,i) => (
        <div key={c.id} className="card" style={{display:"flex",alignItems:"center",gap:12}}>
          <div className="coach-avatar-circle"
            style={{width:40,height:40,fontSize:14,
              background:AVATAR_COLORS[i%AVATAR_COLORS.length].bg,
              color:AVATAR_COLORS[i%AVATAR_COLORS.length].color}}>
            {getInitials(c.name)}
          </div>
          <div style={{flex:1}}>
            <div style={{fontWeight:600,fontSize:14}}>{c.name}</div>
            <div style={{fontSize:12,color:"var(--text-secondary)"}}>{c.email}</div>
            {c.phone && (
              <div style={{fontSize:12,color:"var(--text-tertiary)",display:"flex",alignItems:"center",gap:4,marginTop:2}}>
                <Icon.phone />{c.phone}
              </div>
            )}
          </div>
          <div style={{fontSize:12,color:"var(--text-secondary)",whiteSpace:"nowrap",textAlign:"right"}}>
            <div style={{fontWeight:600,fontSize:16,color:"var(--accent)"}}>{c.sessions}</div>
            <div>sessions</div>
          </div>
        </div>
      ))}
      {!loading && clients.length===0 && <p style={{fontSize:13,color:"var(--text-secondary)"}}>No confirmed sessions yet.</p>}
    </div>
  );
}

// ── MAIN APP ───────────────────────────────────────────────────────────────
export default function App() {
  const { theme, toggle: toggleTheme } = useTheme();
  const { user, loading }              = useAuth();
  const [tab,   setTab]                = useState("book");
  const [toast, setToast]              = useState({ show:false, msg:"" });

  function showToast(msg) {
    setToast({ show:true, msg });
    setTimeout(() => setToast(t => ({...t,show:false})), 3000);
  }

  useEffect(() => {
    if (user) {
      setTab(user.role==="coach"||user.role==="headcoach" ? "dashboard" : "book");
    }
  }, [user?.role]);

  function handleLogout() { signOut(auth); setTab("book"); }

  if (loading) return (
    <div className="app-shell" style={{display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:48,marginBottom:12}}>🎾</div>
        <p style={{color:"var(--text-secondary)",fontSize:14}}>Loading...</p>
      </div>
    </div>
  );

  const isCoach = user?.role==="coach" || user?.role==="headcoach";
  const clientTabs = [
    { key:"book",     label:"Book",     Ic: Icon.cal   },
    { key:"sessions", label:"Sessions", Ic: Icon.clock },
  ];
  const coachTabs = [
    { key:"dashboard", label:"Dashboard", Ic: Icon.shield },
    { key:"clients",   label:"Clients",   Ic: Icon.users  },
  ];
  const tabs = isCoach ? coachTabs : clientTabs;

  return (
    <div className="app-shell">
      <div className="top-bar">
        <div className="app-logo"><div className="logo-icon">🎾</div>CourtBook</div>
        <div className="top-bar-actions">
          <button className="ctrl-btn" onClick={toggleTheme}>
            {theme==="light" ? <Icon.moon /> : <Icon.sun />}
            {theme==="light" ? "Dark" : "Light"}
          </button>
          {user && (
            <button className="ctrl-btn" onClick={handleLogout} style={{color:"var(--danger)",borderColor:"var(--danger)"}}>
              <Icon.logout /> Sign out
            </button>
          )}
        </div>
      </div>

      {!user ? (
        <AuthScreen showToast={showToast} />
      ) : (
        <>
          <div className={`screen ${tab==="book"      ?"active":""}`}><BookScreen user={user} showToast={showToast} /></div>
          <div className={`screen ${tab==="sessions"  ?"active":""}`}><SessionsScreen user={user} /></div>
          <div className={`screen ${tab==="dashboard" ?"active":""}`}><CoachDashboard user={user} showToast={showToast} /></div>
          <div className={`screen ${tab==="clients"   ?"active":""}`}><ClientsScreen /></div>
          <div className="tab-bar">
            {tabs.map(({key,label,Ic}) => (
              <button key={key} className={`tab-item ${tab===key?"active":""}`} onClick={() => setTab(key)}>
                <Ic /><span>{label}</span>
              </button>
            ))}
          </div>
        </>
      )}
      <Toast msg={toast.msg} show={toast.show} />
    </div>
  );
}