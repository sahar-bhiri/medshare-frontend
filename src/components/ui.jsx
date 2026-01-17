export function Card({ children, style }) {
    return (
        <div
            style={{
                background: "rgba(17,31,61,.78)",
                border: "1px solid rgba(255,255,255,.08)",
                borderRadius: 16,
                boxShadow: "0 12px 30px rgba(0,0,0,.25)",
                padding: 16,
                ...style,
            }}
        >
            {children}
        </div>
    );
}

export function Button({ children, variant = "primary", ...props }) {
    const styles =
        variant === "primary"
            ? {
                  background: "linear-gradient(135deg, #5b8cff, #7aa7ff)",
                  color: "#06122a",
                  border: "none",
              }
            : variant === "ghost"
            ? {
                  background: "transparent",
                  color: "#eaf0ff",
                  border: "1px solid rgba(255,255,255,.14)",
              }
            : variant === "danger"
            ? {
                  background: "rgba(255,91,110,.15)",
                  color: "#ffb7c0",
                  border: "1px solid rgba(255,91,110,.35)",
              }
            : {
                  background: "rgba(255,255,255,.08)",
                  color: "#eaf0ff",
                  border: "1px solid rgba(255,255,255,.14)",
              };

    return (
        <button
            {...props}
            style={{
                padding: "10px 14px",
                borderRadius: 12,
                cursor: "pointer",
                fontWeight: 600,
                transition: "transform .05s ease",
                ...styles,
                ...(props.disabled
                    ? { opacity: 0.55, cursor: "not-allowed" }
                    : null),
            }}
            onMouseDown={(e) =>
                (e.currentTarget.style.transform = "scale(.99)")
            }
            onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
            {children}
        </button>
    );
}

export function Input({ label, hint, ...props }) {
    return (
        <label style={{ display: "grid", gap: 6 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                <span style={{ fontWeight: 700 }}>{label}</span>
                {hint ? <span className='small'>{hint}</span> : null}
            </div>
            <input
                {...props}
                style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: "1px solid rgba(255,255,255,.14)",
                    background: "rgba(0,0,0,.18)",
                    color: "#eaf0ff",
                    outline: "none",
                }}
            />
        </label>
    );
}

export function Select({ label, children, ...props }) {
    return (
        <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontWeight: 700 }}>{label}</span>
            <select
                {...props}
                style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: "1px solid rgba(255,255,255,.14)",
                    background: "rgba(0,0,0,.18)",
                    color: "#eaf0ff",
                }}
            >
                {children}
            </select>
        </label>
    );
}

export function Alert({ type = "info", children }) {
    const style =
        type === "error"
            ? {
                  border: "1px solid rgba(255,91,110,.35)",
                  background: "rgba(255,91,110,.12)",
                  color: "#ffb7c0",
              }
            : type === "success"
            ? {
                  border: "1px solid rgba(46,229,157,.35)",
                  background: "rgba(46,229,157,.12)",
                  color: "#b9ffe7",
              }
            : {
                  border: "1px solid rgba(255,255,255,.12)",
                  background: "rgba(255,255,255,.06)",
                  color: "#eaf0ff",
              };

    return (
        <div style={{ padding: 12, borderRadius: 12, ...style }}>
            {children}
        </div>
    );
}
