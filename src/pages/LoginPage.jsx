import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthIntro from "../components/AuthIntro";
import Notice from "../components/Notice";
import { explainError } from "../lib/messages";

export default function LoginPage() {
  const { login, token } = useAuth();
  const nav = useNavigate();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (token) return <Navigate to="/" replace />;

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await login(loginId, password);
      nav("/");
    } catch (err) {
      setError(explainError(err, "login"));
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    submit();
  }

  return (
    <div className="auth-stage">
      <AuthIntro />
      <div className="auth-form-side">
        <h1 className="visually-hidden">로그인</h1>
        <form onSubmit={onSubmit} className="auth-form">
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
              placeholder="비밀번호를 입력하세요"
              required
              autoComplete="current-password"
            />
          </label>
          <Notice notice={error} onRetry={submit} onDismiss={() => setError(null)} />
          <button type="submit" disabled={busy}>
            {busy ? "로그인 중…" : "로그인"}
          </button>
        </form>
        <p className="muted auth-switch">
          계정이 없으신가요? <Link to="/register">회원가입</Link>
        </p>
      </div>
    </div>
  );
}
