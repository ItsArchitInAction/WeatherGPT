import {
  getRainRisk,
  getWindRisk,
  getHeatRisk,
  getVisibilityRisk,
  getThunderstormRisk,
  getOverallRisk,
} from "../services/weatherIntelligence";

function RiskItem({ icon, title, risk }) {
  return (
    <div className="risk-item">
      <div className="risk-icon">{icon}</div>

      <div className="risk-info">
        <strong>{title}</strong>

        <span
          className={`risk-level risk-${risk.level
            .toLowerCase()
            .replace(" ", "-")}`}
        >
          {risk.level}
        </span>

        <p>{risk.description}</p>
      </div>
    </div>
  );
}

function RiskPanel({ weather }) {
  if (!weather) {
    return null;
  }

  const overall = getOverallRisk(weather);

  return (
    <section className="card risk-panel">
      <div className="risk-header">
        <div>
          <span className="eyebrow">WEATHERGPT RISK ENGINE</span>

          <h2>Weather Risk Analysis</h2>
        </div>

        <div
          className={`overall-risk overall-${overall
            .toLowerCase()
            .replace(" ", "-")}`}
        >
          Overall Risk: {overall}
        </div>
      </div>

      <div className="risk-grid">
        <RiskItem icon="🌧️" title="Rainfall" risk={getRainRisk(weather)} />

        <RiskItem
          icon="⛈️"
          title="Thunderstorm"
          risk={getThunderstormRisk(weather)}
        />

        <RiskItem icon="💨" title="Wind" risk={getWindRisk(weather)} />

        <RiskItem icon="🌡️" title="Heat" risk={getHeatRisk(weather)} />

        <RiskItem
          icon="🌫️"
          title="Visibility"
          risk={getVisibilityRisk(weather)}
        />
      </div>
    </section>
  );
}

export default RiskPanel;
