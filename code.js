const DEFAULT_PARCOURS = {
  parcours: {
    id: "waldfit_15_v1",
    app_name: "WaldFit",
    default_segment_meters: 200,
    stations: [
      {
        station: 1,
        title: "Schulterkreisen",
        gear: "none",
        summary: "Lockert Schultergürtel und Brustwirbelsäule.",
        cues: ["Schultern tief halten", "Kreise langsam vergrößern"],
        prescription: {
          easy: { type: "time", value: 30 },
          medium: { type: "time", value: 45 },
          hard: { type: "time", value: 60 }
        },
        alternative_gear: "Mit Trinkflaschen",
        fallback_no_gear: "Armschwünge im Wechsel"
      }
      // weitere Stationen bei Bedarf ergänzen
    ]
  }
};

async function loadParcours() {
  try {
    const res = await fetch("./parcours_15.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    initParcoursData(data, "parcours_15.json");
  } catch (err) {
    initParcoursData(DEFAULT_PARCOURS, "eingebetteter Fallback (ohne Server)");
  }
}

function initParcoursData(data, sourceLabel) {
  STATIONS = data.parcours.stations;
  SEGMENT_METERS = data.parcours.default_segment_meters || 200;
  document.title = `${data.parcours.app_name || "WaldFit"} – Outdoor-Parcours`;
  populateStationPicker();
  el("status").textContent = `WaldFit bereit (${STATIONS.length} Posten · ${sourceLabel}).`;
  el("startBtn").disabled = false;
}
