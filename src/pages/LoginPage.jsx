import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, token } = useAuth();
  const nav = useNavigate();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (token) return <Navigate to="/" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(loginId, password);
      nav("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="card">
        <div className="auth-badge">서강대학교 · SlotLock</div>
        <h1 style={{ marginTop: 0 }}>로그인</h1>
        <p className="muted" style={{ marginTop: 0 }}>
          스터디룸을 예약하려면 계정으로 로그인해 주세요.
        </p>
        <form onSubmit={onSubmit} style={{ display: "grid", gap: "0.9rem" }}>
          <label>
            아이디
            <input
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              type="text"
              placeholder="아이디를 입력하세요"
              required
              autoComplete="username"
            />
          </label>
          <label>
            비밀번호
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              autoComplete="current-password"
            />
          </label>
          {error && <p className="err">{error}</p>}
          <button type="submit" disabled={busy}>
            {busy ? "로그인 중…" : "로그인"}
          </button>
        </form>
        <p className="muted" style={{ marginTop: "1.1rem", marginBottom: 0 }}>
          계정이 없으신가요? <Link to="/register">회원가입</Link>
        </p>
      </div>
    </div>
  );
}
