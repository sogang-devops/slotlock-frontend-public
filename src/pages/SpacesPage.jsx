import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

const SPACE_TYPE_LABELS = {
  STUDY_ROOM: "스터디룸",
  SEMINAR_ROOM: "세미나실",
  MEETING_ROOM: "회의실",
  CLASSROOM: "강의실",
  PC_LAB: "PC 실습실",
  MULTIMEDIA_ROOM: "멀티미디어실",
  SEAT: "열람 좌석",
};

function locationKey(space) {
  return `${space.building_name}|${space.location_detail}`;
}

function locationName(space) {
  return `${space.building_name} ${space.location_detail}`;
}

function seatNumber(space) {
  return Number(space.space_label.replace(/\D/g, ""));
}

export default function SpacesPage() {
  const { token } = useAuth();
  const [spaces, setSpaces] = useState([]);
  const [selectedType, setSelectedType] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .spaces(token)
      .then(setSpaces)
      .catch((e) => setError(e.message));
  }, [token]);

  const types = useMemo(
    () => [...new Set(spaces.map((space) => space.space_type))],
    [spaces]
  );

  const locations = useMemo(() => {
    if (!selectedType) return [];
    const grouped = new Map();
    spaces
      .filter((space) => space.space_type === selectedType)
      .forEach((space) => grouped.set(locationKey(space), space));
    return [...grouped.entries()].map(([key, space]) => ({
      key,
      name: locationName(space),
      count: spaces.filter(
        (item) => item.space_type === selectedType && locationKey(item) === key
      ).length,
    }));
  }, [selectedType, spaces]);

  const selectedSpaces = useMemo(
    () =>
      spaces.filter(
        (space) =>
          space.space_type === selectedType &&
          locationKey(space) === selectedLocation
      ),
    [selectedLocation, selectedType, spaces]
  );

  function selectType(type) {
    setSelectedType(type);
    setSelectedLocation("");
  }

  return (
    <div>
      <div className="hero">
        <span className="eyebrow">서강대학교 · A+ 원정대</span>
        <h1>공간 예약</h1>
        <p className="muted" style={{ margin: 0, maxWidth: 620 }}>
          공간 유형과 위치를 선택한 뒤 30분 단위로 예약하세요. 같은 시간대 중복 예약은 DB에서 차단됩니다.
        </p>
      </div>

      {error && <p className="err">{error}</p>}

      {spaces.length > 0 && (
        <>
          <section className="space-picker-section">
            <h2>1. 공간 유형 선택</h2>
            <div className="space-type-list">
              {types.map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`space-type-button ${selectedType === type ? "is-selected" : ""}`}
                  onClick={() => selectType(type)}
                >
                  {SPACE_TYPE_LABELS[type] || type}
                </button>
              ))}
            </div>
          </section>

          {selectedType && (
            <section className="space-picker-section">
              <h2>2. {selectedType === "SEAT" ? "열람실" : "위치"} 선택</h2>
              <div className="location-grid">
                {locations.map((location) => (
                  <button
                    key={location.key}
                    type="button"
                    className={`location-button ${selectedLocation === location.key ? "is-selected" : ""}`}
                    onClick={() => setSelectedLocation(location.key)}
                  >
                    <strong>{location.name}</strong>
                    <span>{selectedType === "SEAT" ? `${location.count}석` : `${location.count}개 공간`}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {selectedLocation && selectedType === "SEAT" && (
            <section className="space-picker-section">
              <h2>3. 좌석 번호 선택</h2>
              <p className="muted picker-description">번호를 선택한 뒤 예약 시간을 정하세요.</p>
              <div className="seat-number-grid">
                {[...selectedSpaces]
                  .sort((left, right) => seatNumber(left) - seatNumber(right))
                  .map((space) => (
                    <Link key={space.id} to={`/spaces/${space.id}`} className="seat-number-button">
                      {seatNumber(space)}
                    </Link>
                  ))}
              </div>
            </section>
          )}

          {selectedLocation && selectedType !== "SEAT" && (
            <section className="space-picker-section">
              <h2>3. 공간 선택</h2>
              <div className="space-grid">
                {selectedSpaces.map((space) => (
                  <Link
                    key={space.id}
                    to={`/spaces/${space.id}`}
                    className="card card-hover space-card"
                    style={{ color: "inherit" }}
                  >
                    <h3 style={{ margin: "0 0 0.4rem", fontSize: "1.2rem" }}>{space.space_label}</h3>
                    {space.description && (
                      <p className="muted" style={{ margin: 0, minHeight: "2.6em", fontSize: "0.92rem" }}>
                        {space.description}
                      </p>
                    )}
                    <div className="meta">
                      <span className="chip gold">👥 {space.capacity}명</span>
                      <span className="chip">
                        🕒 {space.open_time?.slice(0, 5)}–{space.close_time?.slice(0, 5)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {spaces.length === 0 && !error && <p className="muted">등록된 공간이 없습니다.</p>}
    </div>
  );
}
