import reservationLogo from "../assets/reservation-logo.png";

export default function AuthIntro() {
  return (
    <div className="auth-intro">
      <img className="auth-logo" src={reservationLogo} alt="공간 예약 시스템 로고" />
      <p className="auth-brand">SlotLock</p>
      <p className="auth-brand-sub">서강대학교 공간 예약 시스템</p>
    </div>
  );
}
