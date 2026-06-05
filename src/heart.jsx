import { useEffect, useRef, useState } from "react";

function heartX(t) {
  return 16 * Math.pow(Math.sin(t), 3);
}
function heartY(t) {
  return -(
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t)
  );
}

function getHeartPoints(steps, scale, cx, cy) {
  const pts = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * 2 * Math.PI;
    pts.push({ x: cx + heartX(t) * scale, y: cy + heartY(t) * scale, t });
  }
  return pts;
}

const PHRASE = "我愛你  ";
const RINGS = 7;

export default function LoveHeart() {
  const canvasRef = useRef(null);
  const [tick, setTick] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [noPos, setNoPos] = useState({ x: null, y: null });
  const noRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 50);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2 + 30;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);

    const baseScale = W / 52;

    for (let ring = 0; ring < RINGS; ring++) {
      const ringScale = baseScale * (0.45 + ring * 0.09);
      const fontSize = 13;
      ctx.font = `bold ${fontSize}px 'Noto Sans SC', 'Microsoft YaHei', sans-serif`;

      const phraseW = ctx.measureText(PHRASE).width;
      const SAMPLE = 2000;
      const rawPts = getHeartPoints(SAMPLE, ringScale, cx, cy);

      const arcLen = [0];
      for (let i = 1; i < rawPts.length; i++) {
        const dx = rawPts[i].x - rawPts[i - 1].x;
        const dy = rawPts[i].y - rawPts[i - 1].y;
        arcLen.push(arcLen[i - 1] + Math.sqrt(dx * dx + dy * dy));
      }
      const totalLen = arcLen[arcLen.length - 1];

      const count = Math.floor(totalLen / phraseW);
      const spacing = totalLen / count;
      const offset = (tick * 1.2) % spacing;

      ctx.save();
      ctx.textBaseline = "middle";

      const brightness = 0.4 + (ring / RINGS) * 0.6;
      const r = Math.round(210 * brightness + 30);
      const g = Math.round(80 * brightness);
      const b = Math.round(120 * brightness + 20);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.shadowColor = `rgba(255,140,170,${0.3 + ring * 0.05})`;
      ctx.shadowBlur = ring >= 4 ? 8 : 3;

      for (let p = 0; p < count; p++) {
        const targetDist = (p * spacing + offset) % totalLen;
        let idx = arcLen.findIndex((a) => a >= targetDist);
        if (idx < 1) idx = 1;
        const frac =
          (targetDist - arcLen[idx - 1]) / (arcLen[idx] - arcLen[idx - 1] || 1);
        const px =
          rawPts[idx - 1].x + frac * (rawPts[idx].x - rawPts[idx - 1].x);
        const py =
          rawPts[idx - 1].y + frac * (rawPts[idx].y - rawPts[idx - 1].y);
        const nx = rawPts[idx].x - rawPts[idx - 1].x;
        const ny = rawPts[idx].y - rawPts[idx - 1].y;
        const angle = Math.atan2(ny, nx);

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(angle);
        ctx.fillText(PHRASE, 0, 0);
        ctx.restore();
      }

      ctx.restore();
    }
  }, [tick]);

  const runAwayNo = () => {
    const noBtn = noRef.current;
    if (!noBtn) return;

    const btnW = noBtn.offsetWidth;
    const btnH = noBtn.offsetHeight;

    // Escape across the whole viewport
    const margin = 16;
    const maxX = window.innerWidth - btnW - margin;
    const maxY = window.innerHeight - btnH - margin;

    const randX = Math.floor(margin + Math.random() * maxX);
    const randY = Math.floor(margin + Math.random() * maxY);

    setNoPos({ x: randX, y: randY });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#000",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Noto Sans SC', 'Microsoft YaHei', sans-serif",
      }}
    >
      <canvas
        ref={canvasRef}
        width={660}
        height={620}
        style={{ display: "block", maxWidth: "100%" }}
      />

      {!answered ? (
        <div style={{ textAlign: "center", marginTop: "8px" }}>
          {/* Question */}
          <p
            style={{
              color: "#ff8fab",
              fontSize: "28px",
              fontWeight: "bold",
              letterSpacing: "0.1em",
              marginBottom: "28px",
              textShadow: "0 0 16px rgba(255,100,150,0.7)",
            }}
          >
            你愛我嗎 ？
          </p>

          {/* Button area - relative container for NO to escape in */}
          <div
            ref={containerRef}
            style={{
              position: "relative",
              width: "340px",
              height: "80px",
              margin: "0 auto",
            }}
          >
            {/* YES button - always centered left */}
            <button
              onClick={() => setAnswered(true)}
              style={{
                position: "absolute",
                left: "40px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "linear-gradient(135deg, #ff6b8a, #ff3366)",
                color: "#fff",
                border: "none",
                borderRadius: "50px",
                padding: "14px 40px",
                fontSize: "20px",
                fontWeight: "bold",
                cursor: "pointer",
                boxShadow: "0 0 20px rgba(255,80,120,0.6)",
                fontFamily: "inherit",
                transition: "transform 0.1s, box-shadow 0.1s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform =
                  "translateY(-50%) scale(1.08)";
                e.currentTarget.style.boxShadow =
                  "0 0 32px rgba(255,80,120,0.9)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(-50%) scale(1)";
                e.currentTarget.style.boxShadow =
                  "0 0 20px rgba(255,80,120,0.6)";
              }}
            >
              是 ❤️
            </button>

            {/* NO button - escapes on hover/click */}
            <button
              ref={noRef}
              onMouseEnter={runAwayNo}
              onClick={runAwayNo}
              style={{
                position: "fixed",
                left: noPos.x !== null ? `${noPos.x}px` : "calc(50% + 80px)",
                top: noPos.y !== null ? `${noPos.y}px` : "auto",
                background: "transparent",
                color: "rgba(180,180,180,0.6)",
                border: "2px solid rgba(180,180,180,0.3)",
                borderRadius: "50px",
                padding: "14px 40px",
                fontSize: "20px",
                fontWeight: "bold",
                cursor: "not-allowed",
                fontFamily: "inherit",
                transition:
                  "left 0.08s cubic-bezier(0.2,0,0.8,1), top 0.08s cubic-bezier(0.2,0,0.8,1)",
                userSelect: "none",
              }}
            >
              不是
            </button>
          </div>
        </div>
      ) : (
        <div
          style={{
            marginTop: "16px",
            textAlign: "center",
            animation: "fadeIn 0.6s ease",
          }}
        >
          <p
            style={{
              color: "#ff6b8a",
              fontSize: "32px",
              fontWeight: "bold",
              textShadow: "0 0 24px rgba(255,100,150,0.9)",
              margin: 0,
            }}
          >
            我也愛你 ❤️
          </p>
          <p
            style={{
              color: "rgba(255,150,180,0.6)",
              fontSize: "15px",
              marginTop: "8px",
            }}
          >
            謝謝你的愛 ~
          </p>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.8); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
